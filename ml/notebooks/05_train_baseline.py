import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer

from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix
)


# =========================================
# 1. Load dataset
# =========================================

df = pd.read_csv("ml/data/processed_order_risk_dataset.csv")

X = df.drop(columns=["target", "User_ID", "Order_ID"])
y = df["target"]


# =========================================
# 2. Feature types
# =========================================

categorical_features = X.select_dtypes(
    include=["object", "string"]
).columns.tolist()

numerical_features = X.select_dtypes(
    exclude=["object", "string"]
).columns.tolist()


# =========================================
# 3. Preprocessing
# =========================================

numeric_preprocessor = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler())
])

categorical_preprocessor = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("onehot", OneHotEncoder(handle_unknown="ignore"))
])

preprocessor = ColumnTransformer([
    ("num", numeric_preprocessor, numerical_features),
    ("cat", categorical_preprocessor, categorical_features)
])


# =========================================
# 4. Train / Test split
# =========================================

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


# =========================================
# 5. Logistic Regression
# =========================================

logistic_model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", LogisticRegression(
        max_iter=2000,
        class_weight="balanced"
    ))
])

logistic_model.fit(X_train, y_train)

log_pred = logistic_model.predict(X_test)
log_prob = logistic_model.predict_proba(X_test)[:, 1]


# =========================================
# 6. Random Forest
# =========================================

rf_model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", RandomForestClassifier(
        n_estimators=300,
        max_depth=10,
        min_samples_leaf=5,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    ))
])

rf_model.fit(X_train, y_train)

rf_pred = rf_model.predict(X_test)
rf_prob = rf_model.predict_proba(X_test)[:, 1]


# =========================================
# 7. Evaluation function
# =========================================

def evaluate_model(name, y_true, y_pred, y_prob):

    print(f"\n========== {name} ==========")

    print("Accuracy :", round(
        accuracy_score(y_true, y_pred), 4
    ))

    print("Precision:", round(
        precision_score(y_true, y_pred), 4
    ))

    print("Recall   :", round(
        recall_score(y_true, y_pred), 4
    ))

    print("F1 Score :", round(
        f1_score(y_true, y_pred), 4
    ))

    print("ROC-AUC  :", round(
        roc_auc_score(y_true, y_prob), 4
    ))

    print("\nConfusion Matrix:")
    print(confusion_matrix(y_true, y_pred))


# =========================================
# 8. Results
# =========================================

evaluate_model(
    "LOGISTIC REGRESSION",
    y_test,
    log_pred,
    log_prob
)

evaluate_model(
    "RANDOM FOREST",
    y_test,
    rf_pred,
    rf_prob
)