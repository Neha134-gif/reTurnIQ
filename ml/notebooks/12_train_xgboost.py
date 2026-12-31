import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

from xgboost import XGBClassifier

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix
)


# ==========================================
# 1. LOAD DATA
# ==========================================

df = pd.read_csv("ml/data/main_training_dataset.csv")

X = df.drop(columns=["returned"])
y = df["returned"]

# Remove ID columns from features


# ==========================================
# 2. FEATURE TYPES
# ==========================================

categorical_features = X.select_dtypes(
    include=["object", "string"]
).columns.tolist()

numerical_features = X.select_dtypes(
    exclude=["object", "string"]
).columns.tolist()


# ==========================================
# 3. PREPROCESSING
# ==========================================

numeric_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median"))
])

categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])

preprocessor = ColumnTransformer([
    ("num", numeric_pipeline, numerical_features),
    ("cat", categorical_pipeline, categorical_features)
])


# ==========================================
# 4. SPLIT
# ==========================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\n========== DATA SPLIT ==========")
print("Training:", len(X_train))
print("Testing :", len(X_test))


# ==========================================
# 5. XGBOOST
# ==========================================

model = Pipeline([
    ("preprocessor", preprocessor),

    ("classifier", XGBClassifier(
        n_estimators=300,
        max_depth=5,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        objective="binary:logistic",
        eval_metric="logloss",
        random_state=42,
        n_jobs=-1
    ))
])


# ==========================================
# 6. TRAIN
# ==========================================

print("\nTraining XGBoost...")

model.fit(X_train, y_train)


# ==========================================
# 7. PREDICTION
# ==========================================

y_prob = model.predict_proba(X_test)[:, 1]

# Default threshold
y_pred = (y_prob >= 0.50).astype(int)


# ==========================================
# 8. EVALUATION
# ==========================================

print("\n========== XGBOOST PERFORMANCE ==========")

print("Accuracy :", round(
    accuracy_score(y_test, y_pred), 4
))

print("Precision:", round(
    precision_score(y_test, y_pred), 4
))

print("Recall   :", round(
    recall_score(y_test, y_pred), 4
))

print("F1 Score :", round(
    f1_score(y_test, y_pred), 4
))

print("ROC-AUC  :", round(
    roc_auc_score(y_test, y_prob), 4
))

print("\n========== CONFUSION MATRIX ==========")
print(confusion_matrix(y_test, y_pred))

from sklearn.metrics import precision_score, recall_score, f1_score

print("\n========== THRESHOLD ANALYSIS ==========")

for threshold in [0.30, 0.35, 0.40, 0.45, 0.50, 0.55, 0.60, 0.65, 0.70]:

    threshold_pred = (y_prob >= threshold).astype(int)

    precision = precision_score(
        y_test, threshold_pred, zero_division=0
    )

    recall = recall_score(
        y_test, threshold_pred, zero_division=0
    )

    f1 = f1_score(
        y_test, threshold_pred, zero_division=0
    )

    print(
        f"Threshold: {threshold:.2f} | "
        f"Precision: {precision:.4f} | "
        f"Recall: {recall:.4f} | "
        f"F1: {f1:.4f}"
    )

    # Add this to the END of 12_train_xgboost.py

print("\n========== BUSINESS COST ANALYSIS ==========")

# Assumed business costs
FALSE_POSITIVE_COST = 50
FALSE_NEGATIVE_COST = 200

for threshold in [0.30, 0.35, 0.40, 0.45, 0.50]:

    pred = (y_prob >= threshold).astype(int)

    tn, fp, fn, tp = confusion_matrix(
        y_test, pred
    ).ravel()

    total_cost = (
        fp * FALSE_POSITIVE_COST
        + fn * FALSE_NEGATIVE_COST
    )

    precision = precision_score(
        y_test, pred, zero_division=0
    )

    recall = recall_score(
        y_test, pred, zero_division=0
    )

    print(
        f"Threshold: {threshold:.2f} | "
        f"Precision: {precision:.4f} | "
        f"Recall: {recall:.4f} | "
        f"FP: {fp} | "
        f"FN: {fn} | "
        f"Total Cost: ₹{total_cost:,}"
    )