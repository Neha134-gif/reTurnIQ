import pandas as pd

# Load main 200k dataset
df = pd.read_csv("ml/data/raw/train.csv")

print("\n========== ORIGINAL ==========")
print("Shape:", df.shape)


# ==============================
# 1. Remove useless ID
# ==============================

df = df.drop(columns=["order_id"])


# ==============================
# 2. Clean invalid values
# ==============================

# Product price cannot be negative
df["product_price"] = df["product_price"].clip(lower=0)

# Discount must be between 0 and 100
df["discount_percent"] = df["discount_percent"].clip(0, 100)

# Rating must be between 0 and 5
df["product_rating"] = df["product_rating"].clip(0, 5)

# Return rate must be between 0 and 1
df["past_return_rate"] = df["past_return_rate"].clip(0, 1)

# These cannot logically be negative
df["delivery_delay_days"] = df["delivery_delay_days"].clip(lower=0)
df["session_length_minutes"] = df["session_length_minutes"].clip(lower=0)
df["num_product_views"] = df["num_product_views"].clip(lower=0)


# ==============================
# 3. Behavioural features
# ==============================

df["high_past_return_rate"] = (
    df["past_return_rate"] >= 0.5
).astype(int)

df["frequent_buyer"] = (
    df["past_purchase_count"] >= 10
).astype(int)

df["high_discount"] = (
    df["discount_percent"] >= 50
).astype(int)

df["high_product_views"] = (
    df["num_product_views"] >= 20
).astype(int)


# ==============================
# 4. Interaction features
# ==============================

df["discount_price_interaction"] = (
    df["product_price"] *
    df["discount_percent"] / 100
)

df["return_history_score"] = (
    df["past_return_rate"] *
    df["past_purchase_count"]
)


# ==============================
# 5. Save
# ==============================

output = "ml/data/main_training_dataset.csv"

df.to_csv(output, index=False)

print("\n========== CLEANED DATA ==========")
print("Shape:", df.shape)

print("\nMissing values:")
print(df.isnull().sum().sum())

print("\nTarget:")
print(df["returned"].value_counts())

print("\nTarget percentage:")
print(
    df["returned"]
    .value_counts(normalize=True)
    .mul(100)
)

print("\nSaved:", output)