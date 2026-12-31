import pandas as pd

path = "ml/data/raw/returns_management.csv"

df = pd.read_csv(path)

print("\n========== SHAPE ==========")
print(df.shape)

print("\n========== COLUMNS ==========")
for i, col in enumerate(df.columns, 1):
    print(f"{i}. {col}")

print("\n========== DATA TYPES ==========")
print(df.dtypes)

print("\n========== MISSING VALUES ==========")
print(df.isnull().sum())

print("\n========== FIRST 5 ROWS ==========")
print(df.head())

print("\n========== NUMERICAL SUMMARY ==========")
print(df.describe(include="all").T)

print("\n========== RETURN STATUS ==========")
print(df["Return_Status"].value_counts())

print("\n========== RETURN REASONS ==========")
print(df["Return_Reason"].value_counts())

print("\n========== USERS ==========")
print("Unique users:", df["User_ID"].nunique())

print("\nOrders per user:")
print(df["User_ID"].value_counts().describe())