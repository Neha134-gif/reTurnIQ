import pandas as pd

df = pd.read_csv("ml/data/processed_order_risk_dataset.csv")

print("\n========== DATASET ==========")
print("Rows:", len(df))
print("Columns:", len(df.columns))

# Numerical feature correlation with target
numeric_cols = df.select_dtypes(include="number").columns

correlation = (
    df[numeric_cols]
    .corr()["target"]
    .drop("target")
    .sort_values(key=abs, ascending=False)
)

print("\n========== NUMERICAL FEATURE CORRELATION ==========")
print(correlation)

# Target rate by categorical features
categorical_cols = df.select_dtypes(
    include=["object", "string"]
).columns

for col in categorical_cols:

    if col in ["User_ID", "Order_ID"]:
        continue

    print(f"\n========== {col.upper()} vs TARGET ==========")

    result = (
        df.groupby(col)["target"]
        .agg(["mean", "count"])
        .sort_values("mean", ascending=False)
    )

    print(result)

print("\n========== DONE ==========")