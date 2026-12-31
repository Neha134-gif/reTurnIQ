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


# ==========================================
# 1. LOAD DATA
# ==========================================

df = pd.read_csv("ml/data/main_training_dataset.csv")

X = df.drop(columns=["returned"])
y = df["returned"]


# ID ko model se remove karo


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
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler())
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
# 4. TRAIN / TEST SPLIT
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
# 5. LOGISTIC REGRESSION
# ==========================================

logistic = Pipeline([
    ("preprocessor", preprocessor),
    ("model", LogisticRegression(
        max_iter=1000,
        class_weight="balanced"
    ))
])

logistic.fit(X_train, y_train)

log_pred = logistic.predict(X_test)
log_prob = logistic.predict_proba(X_test)[:, 1]


# ==========================================
# 6. RANDOM FOREST
# ==========================================

random_forest = Pipeline([
    ("preprocessor", preprocessor),
    ("model", RandomForestClassifier(
        n_estimators=200,
        max_depth=12,
        min_samples_leaf=5,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    ))
])

random_forest.fit(X_train, y_train)

rf_pred = random_forest.predict(X_test)
rf_prob = random_forest.predict_proba(X_test)[:, 1]


# ==========================================
# 7. EVALUATION
# ==========================================

def evaluate(name, y_true, predictions, probabilities):

    print(f"\n========== {name} ==========")

    print("Accuracy :", round(
        accuracy_score(y_true, predictions), 4
    ))

    print("Precision:", round(
        precision_score(y_true, predictions), 4
    ))

    print("Recall   :", round(
        recall_score(y_true, predictions), 4
    ))

    print("F1 Score :", round(
        f1_score(y_true, predictions), 4
    ))

    print("ROC-AUC  :", round(
        roc_auc_score(y_true, probabilities), 4
    ))

    print("\nConfusion Matrix:")
    print(confusion_matrix(y_true, predictions))


evaluate(
    "LOGISTIC REGRESSION",
    y_test,
    log_pred,
    log_prob
)

evaluate(
    "RANDOM FOREST",
    y_test,
    rf_pred,
    rf_prob
)
# ==========================================
# FEATURE IMPORTANCE
# ==========================================

rf_classifier = random_forest.named_steps["model"]
rf_preprocessor = random_forest.named_steps["preprocessor"]

feature_names = rf_preprocessor.get_feature_names_out()

importance = pd.Series(
    rf_classifier.feature_importances_,
    index=feature_names
).sort_values(ascending=False)

print("\n========== TOP 15 FEATURES ==========")
print(importance.head(15))