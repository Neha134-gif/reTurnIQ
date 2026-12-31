import pandas as pd

# Load raw data
df = pd.read_csv("ml/data/raw/returns_management.csv")

# Convert date
df["Order_Date"] = pd.to_datetime(df["Order_Date"])

# Sort chronologically
df = df.sort_values(["User_ID", "Order_Date"]).reset_index(drop=True)

# Current order's return status = TARGET
df["target"] = (df["Return_Status"] == "Returned").astype(int)

# -------------------------------------------------
# Create ONLY previous-order information
# -------------------------------------------------

g = df.groupby("User_ID", group_keys=False)

df["previous_orders"] = g.cumcount()

df["previous_returns"] = (
    g["target"].cumsum() - df["target"]
)

df["previous_return_rate"] = (
    df["previous_returns"] /
    df["previous_orders"].replace(0, 1)
)

df["previous_return_cost"] = (
    g["Return_Cost"].cumsum() - df["Return_Cost"]
)

df["previous_order_value"] = (
    g["Order_Value"].cumsum() - df["Order_Value"]
)

# -------------------------------------------------
# Useful behavioural flags
# -------------------------------------------------

df["has_return_history"] = (
    df["previous_returns"] > 0
).astype(int)

df["high_return_history"] = (
    df["previous_return_rate"] >= 0.5
).astype(int)

df["repeated_return_history"] = (
    df["previous_returns"] >= 2
).astype(int)

# -------------------------------------------------
# Keep current-order information
# -------------------------------------------------

features = [
    "User_ID",
    "Order_ID",

    # Current order
    "Product_Price",
    "Order_Quantity",
    "Discount_Applied",
    "Shipping_Method",
    "Payment_Method",
    "User_Age",
    "Product_Category",

    # Historical behaviour
    "previous_orders",
    "previous_returns",
    "previous_return_rate",
    "previous_return_cost",
    "previous_order_value",
    "has_return_history",
    "high_return_history",
    "repeated_return_history",

    # Target
    "target"
]

model_df = df[features].copy()

# -------------------------------------------------
# Remove first-order customers
# -------------------------------------------------
# They have no historical behaviour yet.

model_df = model_df[
    model_df["previous_orders"] > 0
].copy()

# Save
output_path = "ml/data/processed_order_risk_dataset.csv"

model_df.to_csv(output_path, index=False)

# -------------------------------------------------
# Inspection
# -------------------------------------------------

print("\n========== FINAL ORDER DATA ==========")
print("Rows:", len(model_df))
print("Columns:", len(model_df.columns))

print("\n========== TARGET ==========")
print(model_df["target"].value_counts())
print(model_df["target"].value_counts(normalize=True) * 100)

print("\n========== SAMPLE ==========")
print(model_df.head())

print("\n========== PREVIOUS RETURN RATE ==========")
print(model_df["previous_return_rate"].describe())

print("\nSaved:", output_path)