import pandas as pd

df = pd.read_csv("ml/data/main_training_dataset.csv")

print("\n========== RETURN RATE BY PAST RETURN RATE ==========")

df["past_return_rate_bin"] = pd.cut(
    df["past_return_rate"],
    bins=[-0.01, 0.1, 0.3, 0.5, 0.75, 1.0],
    labels=[
        "0-10%",
        "10-30%",
        "30-50%",
        "50-75%",
        "75-100%"
    ]
)

print(
    df.groupby("past_return_rate_bin", observed=False)["returned"]
    .agg(["mean", "count"])
)


print("\n========== RETURN RATE BY PURCHASE COUNT ==========")

df["purchase_count_bin"] = pd.cut(
    df["past_purchase_count"],
    bins=[0, 5, 10, 15, 20, 30],
    labels=[
        "1-5",
        "6-10",
        "11-15",
        "16-20",
        "21+"
    ]
)

print(
    df.groupby("purchase_count_bin", observed=False)["returned"]
    .agg(["mean", "count"])
)


print("\n========== RETURN RATE BY DISCOUNT ==========")

df["discount_bin"] = pd.cut(
    df["discount_percent"],
    bins=[-1, 10, 25, 50, 75, 101],
    labels=[
        "0-10%",
        "10-25%",
        "25-50%",
        "50-75%",
        "75%+"
    ]
)

print(
    df.groupby("discount_bin", observed=False)["returned"]
    .agg(["mean", "count"])
)


print("\n========== RETURN RATE BY PRODUCT RATING ==========")

df["rating_bin"] = pd.cut(
    df["product_rating"],
    bins=[0, 1, 2, 3, 4, 5],
    labels=[
        "0-1",
        "1-2",
        "2-3",
        "3-4",
        "4-5"
    ]
)

print(
    df.groupby("rating_bin", observed=False)["returned"]
    .agg(["mean", "count"])
)


print("\n========== RETURN RATE BY PRODUCT CATEGORY ==========")

print(
    df.groupby("product_category")["returned"]
    .agg(["mean", "count"])
    .sort_values("mean", ascending=False)
)