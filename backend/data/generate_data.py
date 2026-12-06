
import pandas as pd
import numpy as np
from pathlib import Path

# Reproducible synthetic data
rng = np.random.default_rng(42)

customers = 1000
days = 30

records = []

for customer_num in range(1, customers + 1):

    customer_id = f"CUST{customer_num:04d}"

    # Each customer has a different underlying risk profile
    customer_risk = rng.uniform(0, 1)

    for day in range(days):

        # Generate customer activity
        failed_transactions = rng.poisson(
            0.3 + customer_risk * 4
        )

        successful_transactions = rng.poisson(
            10
        )

        login_failures = rng.poisson(
            0.2 + customer_risk * 2
        )

        support_contacts = rng.poisson(
            0.2 + customer_risk * 1.5
        )

        negative_feedback = rng.binomial(
            3,
            min(0.05 + customer_risk * 0.45, 0.95)
        )

        # Generate a future complaint probability
        score = (
            -3.0
            + 0.35 * failed_transactions
            + 0.30 * login_failures
            + 0.45 * support_contacts
            + 0.55 * negative_feedback
            + customer_risk
        )

        probability = 1 / (1 + np.exp(-score))

        # Target: complaint within the next 7 days
        complaint_next_7d = rng.binomial(
            1, probability
        )

        records.append({
            "customer_id": customer_id,
            "day": day + 1,
            "failed_transactions": failed_transactions,
            "successful_transactions": successful_transactions,
            "login_failures": login_failures,
            "support_contacts": support_contacts,
            "negative_feedback": negative_feedback,
            "complaint_next_7d": complaint_next_7d
        })


# Convert records into a DataFrame
df = pd.DataFrame(records)

# Save CSV file
output_path = Path(__file__).resolve().parent / "customer_activity.csv"

df.to_csv(output_path, index=False)

print("ResolveIQ dataset generated successfully!")
print("Total records:", len(df))
print("Total customers:", df["customer_id"].nunique())
print("\nDataset preview:")
print(df.head())

print("\nComplaint distribution:")
print(df["complaint_next_7d"].value_counts())

print("\nSaved at:", output_path)
