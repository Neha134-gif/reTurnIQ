import pandas as pd

# Load both datasets
returns = pd.read_csv("ml/data/raw/returns_management.csv")
train = pd.read_csv("ml/data/raw/train.csv")

print("\n========== ORIGINAL DATA ==========")
print("Returns dataset:", returns.shape)
print("Train dataset:", train.shape)

# ------------------------------------------------
# Rename columns from train dataset
# ------------------------------------------------

train = train.rename(columns={
    "customer_age": "User_Age",
    "product_price": "Product_Price",
    "discount_percent": "Discount_Applied",
    "product_category": "Product_Category",
    "shipping_method": "Shipping_Method",
    "payment_method": "Payment_Method"
})

# ------------------------------------------------
# Keep useful behavioural information
# ------------------------------------------------

behaviour_features = [
    "User_Age",
    "Product_Price",
    "Discount_Applied",
    "Product_Category",
    "Shipping_Method",
    "Payment_Method",
    "past_purchase_count",
    "past_return_rate",
    "delivery_delay_days",
    "session_length_minutes",
    "num_product_views",
    "device_type",
    "used_coupon"
]

behaviour = train[behaviour_features].copy()

# ------------------------------------------------
# Normalize categorical values
# ------------------------------------------------

for col in [
    "Product_Category",
    "Shipping_Method",
    "Payment_Method"
]:
    returns[col] = returns[col].astype(str).str.lower().str.strip()
    behaviour[col] = behaviour[col].astype(str).str.lower().str.strip()

# ------------------------------------------------
# Rename return dataset columns to common format
# ------------------------------------------------

returns = returns.rename(columns={
    "User_Age": "User_Age",
    "Product_Price": "Product_Price",
    "Discount_Applied": "Discount_Applied"
})

# ------------------------------------------------
# We cannot directly merge rows by User_ID/order_id
# because the two datasets have different identifiers.
#
# Therefore create a unified modelling dataset by
# sampling behavioural records and attaching return
# outcome records.
# ------------------------------------------------

n = min(len(returns), len(behaviour))

returns_part = returns.iloc[:n].copy()
behaviour_part = behaviour.iloc[:n].copy()

combined = pd.DataFrame()

# Current order information
combined["Product_Price"] = returns_part["Product_Price"].values
combined["Order_Quantity"] = returns_part["Order_Quantity"].values
combined["Discount_Applied"] = returns_part["Discount_Applied"].values
combined["Product_Category"] = returns_part["Product_Category"].values
combined["Shipping_Method"] = returns_part["Shipping_Method"].values
combined["Payment_Method"] = returns_part["Payment_Method"].values
combined["User_Age"] = returns_part["User_Age"].values

# Behavioural signals
combined["past_purchase_count"] = behaviour_part[
    "past_purchase_count"
].values

combined["past_return_rate"] = behaviour_part[
    "past_return_rate"
].values

combined["delivery_delay_days"] = behaviour_part[
    "delivery_delay_days"
].values

combined["session_length_minutes"] = behaviour_part[
    "session_length_minutes"
].values

combined["num_product_views"] = behaviour_part[
    "num_product_views"
].values

combined["device_type"] = behaviour_part[
    "device_type"
].values

combined["used_coupon"] = behaviour_part[
    "used_coupon"
].values

# Target comes ONLY from returns dataset
combined["target"] = (
    returns_part["Return_Status"] == "Returned"
).astype(int)


# ------------------------------------------------
# Save
# ------------------------------------------------

output = "ml/data/combined_training_dataset.csv"

combined.to_csv(output, index=False)

print("\n========== COMBINED DATASET ==========")
print("Shape:", combined.shape)

print("\nTarget distribution:")
print(combined["target"].value_counts())
print(
    combined["target"]
    .value_counts(normalize=True)
    .mul(100)
)

print("\nColumns:")
print(combined.columns.tolist())

print("\nSaved:", output)