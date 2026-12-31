import pandas as pd

# Load raw data
df = pd.read_csv("ml/data/raw/returns_management.csv")

# Convert date column
df["Order_Date"] = pd.to_datetime(df["Order_Date"])

# Create return indicator
df["is_returned"] = (df["Return_Status"] == "Returned").astype(int)

# Create return cost only for returned orders
df["actual_return_cost"] = df["Return_Cost"] * df["is_returned"]

# -----------------------------------
# Customer-level feature engineering
# -----------------------------------

customer_features = df.groupby("User_ID").agg(
    total_orders=("Order_ID", "count"),
    total_returns=("is_returned", "sum"),
    avg_order_value=("Order_Value", "mean"),
    total_order_value=("Order_Value", "sum"),
    total_return_cost=("actual_return_cost", "sum"),
    avg_days_to_return=("Days_to_Return", "mean"),
    avg_product_price=("Product_Price", "mean"),
    avg_discount=("Discount_Applied", "mean"),
    avg_order_quantity=("Order_Quantity", "mean"),
    avg_profit_loss=("Profit_Loss", "mean"),
    avg_user_age=("User_Age", "mean")
)

# Return rate
customer_features["return_rate"] = (
    customer_features["total_returns"]
    / customer_features["total_orders"]
)

# -----------------------------------
# Risk-related behavioural features
# -----------------------------------

customer_features["high_return_frequency"] = (
    customer_features["return_rate"] >= 0.5
).astype(int)

customer_features["high_value_customer"] = (
    customer_features["avg_order_value"]
    >= customer_features["avg_order_value"].median()
).astype(int)

# -----------------------------------
# Inspect result
# -----------------------------------

print("\n========== CUSTOMER FEATURES ==========")
print(customer_features.head())

print("\n========== SHAPE ==========")
print(customer_features.shape)

print("\n========== SUMMARY ==========")
print(customer_features.describe())

print("\n========== RETURN RATE ==========")
print(customer_features["return_rate"].describe())

print("\n========== HIGH RETURN FREQUENCY ==========")
print(customer_features["high_return_frequency"].value_counts())

# Save engineered dataset
customer_features.to_csv(
    "ml/data/processed_customer_features.csv"
)

print("\nSaved: ml/data/processed_customer_features.csv")

print("\n========== RISK SIGNAL DISTRIBUTION ==========")

print("\nReturn rate >= 50%:")
print((customer_features["return_rate"] >= 0.5).sum())

print("\nReturn rate >= 75%:")
print((customer_features["return_rate"] >= 0.75).sum())

print("\nReturn rate = 100%:")
print((customer_features["return_rate"] == 1.0).sum())

print("\nUsers with 2+ returns:")
print((customer_features["total_returns"] >= 2).sum())

print("\nUsers with 3+ returns:")
print((customer_features["total_returns"] >= 3).sum())

print("\nTotal return cost:")
print(customer_features["total_return_cost"].describe())

print("\nAverage days to return:")
print(customer_features["avg_days_to_return"].describe())

print("\n========== RISK SIGNAL ANALYSIS ==========")

signals = {
    "return_rate >= 0.5": customer_features["return_rate"] >= 0.5,
    "return_rate >= 0.75": customer_features["return_rate"] >= 0.75,
    "2+ returns": customer_features["total_returns"] >= 2,
    "3+ returns": customer_features["total_returns"] >= 3,
    "return_cost >= 400": customer_features["total_return_cost"] >= 400,
    "avg_days_to_return <= 3": customer_features["avg_days_to_return"] <= 3,
}

for name, condition in signals.items():
    print(f"{name}: {condition.sum()} users ({condition.mean() * 100:.2f}%)")