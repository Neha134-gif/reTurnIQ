import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

from xgboost import XGBClassifier


# ==========================================
# 1. LOAD DATA
# ==========================================

df = pd.read_csv("ml/data/main_training_dataset.csv")

X = df.drop(columns=["returned"])
y = df["returned"]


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
# 4. FINAL MODEL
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
# 5. TRAIN ON FULL DATA
# ==========================================

print("\nTraining final model on 200,000 records...")

model.fit(X, y)


# ==========================================
# 6. SAVE MODEL
# ==========================================

output = "ml/models/return_risk_model.joblib"

model_path = "ml/models"

import os
os.makedirs(model_path, exist_ok=True)

joblib.dump(model, output)

print("\n========== MODEL SAVED ==========")
print(output)

print("\nProduction threshold: 0.30")

print("\nRisk levels:")
print("0.00 - 0.30 → Low Risk")
print("0.30 - 0.60 → Medium Risk")
print("0.60 - 1.00 → High Risk")