from datetime import datetime, timedelta, timezone
from io import BytesIO
import hashlib
import hmac
import json
import os

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel
import joblib
import jwt
import pandas as pd
import xgboost as xgb

from backend.database.database import engine, Base, SessionLocal
from backend.database import models

Base.metadata.create_all(bind=engine)


def ensure_order_columns():
    with engine.begin() as conn:
        cols = [
            row[1]
            for row in conn.exec_driver_sql("PRAGMA table_info(orders)").fetchall()
        ]
        if "decision" not in cols:
            conn.exec_driver_sql(
                "ALTER TABLE orders ADD COLUMN decision VARCHAR DEFAULT 'Pending'"
            )
        if "risk_factors" not in cols:
            conn.exec_driver_sql(
                "ALTER TABLE orders ADD COLUMN risk_factors TEXT"
            )
        if "user_id" not in cols:
            conn.exec_driver_sql(
                "ALTER TABLE orders ADD COLUMN user_id INTEGER"
            )


ensure_order_columns()

JWT_SECRET_KEY = os.getenv(
    "JWT_SECRET_KEY", "returniq-dev-secret-key-change-in-production"
)
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

security = HTTPBearer(auto_error=False)

app = FastAPI(
    title="reTurnIQ API",
    description="AI-powered return risk prediction API",
    version="1.0.0"
)

allowed_origins = ["http://localhost:5173"]
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("ml/models/return_risk_model.joblib")

CATEGORICAL_COLS = [
    "device_type",
    "product_category",
    "shipping_method",
    "payment_method",
]

FEATURE_LABELS = {
    "customer_age": "Customer age",
    "product_price": "Product price",
    "discount_percent": "Discount",
    "product_rating": "Product rating",
    "past_purchase_count": "Past purchases",
    "past_return_rate": "Past return rate",
    "delivery_delay_days": "Delivery delay",
    "session_length_minutes": "Session length",
    "num_product_views": "Product views",
    "device_type": "Device type",
    "product_category": "Product category",
    "shipping_method": "Shipping method",
    "payment_method": "Payment method",
    "used_coupon": "Coupon usage",
    "high_past_return_rate": "High return history",
    "frequent_buyer": "Frequent buyer status",
    "high_discount": "High discount tier",
    "high_product_views": "High view count",
    "discount_price_interaction": "Discount amount",
    "return_history_score": "Return history score",
}


class OrderInput(BaseModel):
    customer_age: int
    product_price: float
    discount_percent: float
    product_rating: float
    past_purchase_count: int
    past_return_rate: float
    delivery_delay_days: float
    session_length_minutes: float
    num_product_views: int
    device_type: str
    product_category: str
    shipping_method: str
    payment_method: str
    used_coupon: int


class SignupInput(BaseModel):
    name: str
    email: str
    password: str


class LoginInput(BaseModel):
    email: str
    password: str


class DecisionInput(BaseModel):
    decision: str


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    password_hash = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=16384,
        r=8,
        p=1,
    )
    return salt.hex() + ":" + password_hash.hex()


def verify_password(password: str, stored_hash: str) -> bool:
    salt_hex, hash_hex = stored_hash.split(":")
    salt = bytes.fromhex(salt_hex)
    stored_password_hash = bytes.fromhex(hash_hex)
    password_hash = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=16384,
        r=8,
        p=1,
    )
    return hmac.compare_digest(password_hash, stored_password_hash)


def create_access_token(user_id: int, email: str) -> str:
    payload = {
        "sub": str(user_id),
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    try:
        payload = jwt.decode(
            credentials.credentials,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
        )
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401, detail="Session expired. Please log in again."
        )
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid authentication token.")


def get_shap_reasons(data: pd.DataFrame, order: OrderInput, top_k: int = 3):
    preprocessor = model.named_steps["preprocessor"]
    classifier = model.named_steps["classifier"]

    transformed = preprocessor.transform(data)
    feature_names = preprocessor.get_feature_names_out()

    dmat = xgb.DMatrix(transformed)
    contribs = classifier.get_booster().predict(dmat, pred_contribs=True)[0][:-1]

    grouped = {}
    for raw_name, val in zip(feature_names, contribs):
        base_name = raw_name
        if raw_name.startswith("num__"):
            base_name = raw_name[5:]
        elif raw_name.startswith("cat__"):
            stripped = raw_name[5:]
            for col in CATEGORICAL_COLS:
                if stripped.startswith(col + "_"):
                    base_name = col
                    break
        grouped[base_name] = grouped.get(base_name, 0.0) + float(val)

    top_items = sorted(
        grouped.items(),
        key=lambda item: abs(item[1]),
        reverse=True
    )[:top_k]

    order_dict = order.model_dump()
    reasons = []

    for feat, score in top_items:
        label = FEATURE_LABELS.get(feat, feat.replace("_", " ").capitalize())
        direction = "increases risk" if score > 0 else "lowers risk"
        sign = "+" if score > 0 else ""

        if feat == "past_return_rate":
            val_str = f" ({order.past_return_rate * 100:.0f}%)"
        elif feat == "discount_percent":
            val_str = f" ({order.discount_percent:.0f}%)"
        elif feat == "product_price":
            val_str = f" (₹{order.product_price:.0f})"
        elif feat == "used_coupon":
            val_str = f" ({'Yes' if order.used_coupon else 'No'})"
        elif feat in order_dict:
            val_str = f" ({order_dict[feat]})"
        else:
            val_str = ""

        reasons.append(f"{label}{val_str} — {direction} ({sign}{score:.2f})")

    return reasons


def serialize_order(order: models.Order):
    try:
        factors = json.loads(order.risk_factors) if order.risk_factors else []
    except Exception:
        factors = []

    return {
        "id": order.id,
        "customer_age": order.customer_age,
        "product_price": order.product_price,
        "discount_percent": order.discount_percent,
        "product_rating": order.product_rating,
        "past_purchase_count": order.past_purchase_count,
        "past_return_rate": order.past_return_rate,
        "delivery_delay_days": order.delivery_delay_days,
        "session_length_minutes": order.session_length_minutes,
        "num_product_views": order.num_product_views,
        "device_type": order.device_type,
        "product_category": order.product_category,
        "shipping_method": order.shipping_method,
        "payment_method": order.payment_method,
        "used_coupon": order.used_coupon,
        "return_probability": order.return_probability,
        "risk_level": order.risk_level,
        "decision": order.decision or "Pending",
        "risk_factors": factors,
    }


def run_single_prediction(order: OrderInput, user_id: int):
    data = pd.DataFrame([order.model_dump()])

    data["discount_price_interaction"] = (
        data["product_price"] * data["discount_percent"] / 100
    )
    data["high_product_views"] = (data["num_product_views"] >= 20).astype(int)
    data["high_discount"] = (data["discount_percent"] >= 50).astype(int)
    data["return_history_score"] = (
        data["past_return_rate"] * data["past_purchase_count"]
    )
    data["high_past_return_rate"] = (data["past_return_rate"] >= 0.5).astype(int)
    data["frequent_buyer"] = (data["past_purchase_count"] >= 10).astype(int)

    probability = float(model.predict_proba(data)[0][1])

    if probability < 0.30:
        risk = "Low"
    elif probability < 0.60:
        risk = "Medium"
    else:
        risk = "High"

    risk_factors = get_shap_reasons(data, order, top_k=3)
    estimated_return_cost = round(probability * 200, 2)

    if risk == "High":
        recommendation = (
            "Hold for review and confirm order details before shipping."
        )
    elif risk == "Medium":
        recommendation = (
            "Monitor this order and consider proactive return-prevention measures."
        )
    else:
        recommendation = "Low risk. Safe to ship normally."

    db = SessionLocal()
    try:
        new_order = models.Order(
            user_id=user_id,
            customer_age=order.customer_age,
            product_price=order.product_price,
            discount_percent=order.discount_percent,
            product_rating=order.product_rating,
            past_purchase_count=order.past_purchase_count,
            past_return_rate=order.past_return_rate,
            delivery_delay_days=order.delivery_delay_days,
            session_length_minutes=order.session_length_minutes,
            num_product_views=order.num_product_views,
            device_type=order.device_type,
            product_category=order.product_category,
            shipping_method=order.shipping_method,
            payment_method=order.payment_method,
            used_coupon=bool(order.used_coupon),
            return_probability=probability,
            risk_level=risk,
            decision="Pending",
            risk_factors=json.dumps(risk_factors),
        )

        db.add(new_order)
        db.commit()
        db.refresh(new_order)
        order_id = new_order.id
    finally:
        db.close()

    return {
        "id": order_id,
        "return_probability": round(probability, 4),
        "return_probability_percent": round(probability * 100, 2),
        "risk_level": risk,
        "decision": "Pending",
        "risk_factors": risk_factors,
        "estimated_return_cost": estimated_return_cost,
        "recommendation": recommendation
    }


@app.get("/")
def root():
    return {
        "message": "reTurnIQ API is running",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/signup")
def signup(user: SignupInput):
    db = SessionLocal()
    try:
        email = user.email.strip().lower()
        name = user.name.strip()

        existing_user = (
            db.query(models.User)
            .filter(models.User.email == email)
            .first()
        )

        if existing_user:
            return {
                "status": "error",
                "message": "An account with this email already exists."
            }

        password_hash = hash_password(user.password)

        new_user = models.User(
            name=name,
            email=email,
            password_hash=password_hash
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        token = create_access_token(new_user.id, new_user.email)

        return {
            "status": "success",
            "message": "Account created successfully.",
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": new_user.id,
                "name": new_user.name,
                "email": new_user.email
            }
        }
    finally:
        db.close()


@app.post("/login")
def login(user: LoginInput):
    db = SessionLocal()
    try:
        email = user.email.strip().lower()

        existing_user = (
            db.query(models.User)
            .filter(models.User.email == email)
            .first()
        )

        if not existing_user:
            return {
                "status": "no_account",
                "message": "No account found with this email."
            }

        if not verify_password(user.password, existing_user.password_hash):
            return {
                "status": "error",
                "message": "Incorrect password. Please try again."
            }

        token = create_access_token(existing_user.id, existing_user.email)

        return {
            "status": "success",
            "message": "Login successful.",
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": existing_user.id,
                "name": existing_user.name,
                "email": existing_user.email
            }
        }
    finally:
        db.close()


@app.post("/predict")
def predict_return_risk(
    order: OrderInput,
    current_user: dict = Depends(get_current_user),
):
    return run_single_prediction(order, int(current_user["sub"]))


@app.post("/upload-csv")
async def upload_csv(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a CSV file.")

    contents = await file.read()

    try:
        df = pd.read_csv(BytesIO(contents))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid CSV file.")

    if df.empty:
        raise HTTPException(status_code=400, detail="CSV file is empty.")

    required_columns = [
        "customer_age",
        "product_price",
        "discount_percent",
        "product_rating",
        "past_purchase_count",
        "past_return_rate",
        "delivery_delay_days",
        "session_length_minutes",
        "num_product_views",
        "device_type",
        "product_category",
        "shipping_method",
        "payment_method",
        "used_coupon",
    ]

    missing_columns = [col for col in required_columns if col not in df.columns]
    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail=f"Missing columns: {missing_columns}"
        )

    user_id = int(current_user["sub"])
    results = []
    errors = []

    for index, row in df.iterrows():
        try:
            row_data = row.where(pd.notna(row), None).to_dict()
            order_input = OrderInput(**row_data)
            prediction = run_single_prediction(order_input, user_id)
            results.append({
                "row": int(index) + 2,
                "prediction": prediction
            })
        except Exception as e:
            errors.append({
                "row": int(index) + 2,
                "error": str(e)
            })

    return {
        "message": "CSV processing completed",
        "total_rows": len(df),
        "successful_predictions": len(results),
        "failed_rows": len(errors),
        "results": results,
        "errors": errors
    }


@app.get("/orders")
def get_orders(current_user: dict = Depends(get_current_user)):
    user_id = int(current_user["sub"])
    db = SessionLocal()
    try:
        orders = (
            db.query(models.Order)
            .filter(models.Order.user_id == user_id)
            .order_by(models.Order.id.desc())
            .all()
        )
        return [serialize_order(order) for order in orders]
    finally:
        db.close()


@app.patch("/orders/{order_id}/decision")
def update_order_decision(
    order_id: int,
    payload: DecisionInput,
    current_user: dict = Depends(get_current_user),
):
    allowed = {"Pending", "Ship", "Hold"}
    decision = payload.decision.strip().capitalize()

    if decision not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Decision must be Pending, Ship, or Hold."
        )

    user_id = int(current_user["sub"])
    db = SessionLocal()
    try:
        order = (
            db.query(models.Order)
            .filter(models.Order.id == order_id, models.Order.user_id == user_id)
            .first()
        )
        if not order:
            raise HTTPException(status_code=404, detail="Order not found.")

        order.decision = decision
        db.commit()
        db.refresh(order)

        return {
            "id": order.id,
            "decision": order.decision
        }
    finally:
        db.close()


@app.get("/analytics")
def get_analytics(current_user: dict = Depends(get_current_user)):
    user_id = int(current_user["sub"])
    db = SessionLocal()
    try:
        orders = (
            db.query(models.Order)
            .filter(models.Order.user_id == user_id)
            .all()
        )
        total_orders = len(orders)

        high_risk_orders = sum(1 for order in orders if order.risk_level == "High")
        medium_risk_orders = sum(1 for order in orders if order.risk_level == "Medium")
        low_risk_orders = sum(1 for order in orders if order.risk_level == "Low")

        if total_orders > 0:
            average_probability = (
                sum(order.return_probability for order in orders) / total_orders
            )
        else:
            average_probability = 0

        estimated_total_return_cost = average_probability * total_orders * 200

        return {
            "total_orders": total_orders,
            "high_risk_orders": high_risk_orders,
            "medium_risk_orders": medium_risk_orders,
            "low_risk_orders": low_risk_orders,
            "average_return_probability": round(average_probability * 100, 2),
            "estimated_total_return_cost": round(estimated_total_return_cost, 2),
        }
    finally:
        db.close()