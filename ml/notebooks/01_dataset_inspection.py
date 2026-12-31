import pandas as pd

# -----------------------------
# 1. Load the training dataset
# -----------------------------
train_path = "ml/data/raw/train.csv"

df = pd.read_csv(train_path)

print("\n========== DATASET SHAPE ==========")
print("Rows:", df.shape[0])
print("Columns:", df.shape[1])


# -----------------------------
# 2. Column names
# -----------------------------
print("\n========== COLUMN NAMES ==========")

for i, column in enumerate(df.columns, start=1):
    print(f"{i}. {column}")


# -----------------------------
# 3. Data types
# -----------------------------
print("\n========== DATA TYPES ==========")
print(df.dtypes)


# -----------------------------
# 4. Missing values
# -----------------------------
print("\n========== MISSING VALUES ==========")

missing = df.isnull().sum()

missing = missing[missing > 0].sort_values(ascending=False)

if len(missing) == 0:
    print("No missing values found.")
else:
    print(missing)


# -----------------------------
# 5. Basic statistics
# -----------------------------
print("\n========== NUMERICAL SUMMARY ==========")
print(df.describe())


# -----------------------------
# 6. Target distribution
# -----------------------------
print("\n========== TARGET DISTRIBUTION ==========")

print(df["returned"].value_counts())

print("\nTarget percentage:")
print(df["returned"].value_counts(normalize=True) * 100)


# -----------------------------
# 7. First 5 rows
# -----------------------------
print("\n========== FIRST 5 ROWS ==========")
print(df.head())

# -----------------------------
# 8. Unique values in categorical columns
# -----------------------------
print("\n========== CATEGORICAL FEATURES ==========")

categorical_columns = df.select_dtypes(include="object").columns

for column in categorical_columns:
    print(f"\n{column}:")
    print("Unique values:", df[column].nunique())
    print(df[column].value_counts())


# -----------------------------
# 9. Unique order IDs
# -----------------------------
print("\n========== ORDER ID CHECK ==========")

print("Total rows:", len(df))
print("Unique order IDs:", df["order_id"].nunique())

duplicate_orders = df["order_id"].duplicated().sum()

print("Duplicate order IDs:", duplicate_orders)


# -----------------------------
# 10. Suspicious numerical values
# -----------------------------
print("\n========== DATA QUALITY CHECK ==========")

print("\nNegative product prices:")
print((df["product_price"] < 0).sum())

print("\nCustomer age below 18:")
print((df["customer_age"] < 18).sum())

print("\nDiscount below 0:")
print((df["discount_percent"] < 0).sum())

print("\nDiscount above 100:")
print((df["discount_percent"] > 100).sum())

print("\nPast return rate below 0:")
print((df["past_return_rate"] < 0).sum())

print("\nPast return rate above 100:")
print((df["past_return_rate"] > 100).sum())


# -----------------------------
# 11. Target vs important features
# -----------------------------
print("\n========== TARGET MEANS ==========")

numeric_columns = df.select_dtypes(include="number").columns

print(
    df.groupby("returned")[numeric_columns]
      .mean()
      .T
)

# -----------------------------
# 12. Numerical feature ranges
# -----------------------------
print("\n========== NUMERICAL FEATURE RANGES ==========")

numerical_features = [
    "customer_age",
    "product_price",
    "discount_percent",
    "product_rating",
    "past_purchase_count",
    "past_return_rate",
    "delivery_delay_days",
    "session_length_minutes",
    "num_product_views"
]

for column in numerical_features:
    print(f"\n{column}")
    print("Min:", df[column].min())
    print("Max:", df[column].max())
    print("Mean:", df[column].mean())
    print("Median:", df[column].median())


# -----------------------------
# 13. Numerical feature vs target
# -----------------------------
print("\n========== NUMERICAL FEATURES BY TARGET ==========")

for column in numerical_features:
    print(f"\n--- {column} ---")
    print(
        df.groupby("returned")[column]
        .agg(["mean", "median", "min", "max"])
    )


# -----------------------------
# 14. Categorical feature vs target
# -----------------------------
print("\n========== CATEGORICAL FEATURES VS TARGET ==========")

categorical_features = [
    "device_type",
    "product_category",
    "shipping_method",
    "payment_method",
    "used_coupon"
]

for column in categorical_features:
    print(f"\n--- {column} ---")
    print(
        pd.crosstab(
            df[column],
            df["returned"],
            normalize="index"
        ) * 100
    )