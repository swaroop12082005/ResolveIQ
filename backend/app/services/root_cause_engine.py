
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_PATH = BASE_DIR / "data" / "customer_activity.csv"

def analyze_root_causes():
    data = pd.read_csv(DATA_PATH)

    complaint_data = data[data["complaint_next_7d"] == 1]

    causes = {
        "Repeated transaction failures": int(
            (complaint_data["failed_transactions"] >= 3).sum()
        ),
        "Repeated login failures": int(
            (complaint_data["login_failures"] >= 3).sum()
        ),
        "Frequent support requests": int(
            (complaint_data["support_contacts"] >= 2).sum()
        ),
        "Negative customer feedback": int(
            (complaint_data["negative_feedback"] >= 2).sum()
        )
    }

    ranked_causes = sorted(
        causes.items(),
        key=lambda item: item[1],
        reverse=True
    )

    return {
        "total_complaint_records": len(complaint_data),
        "root_cause_patterns": [
            {
                "cause": cause,
                "affected_records": count
            }
            for cause, count in ranked_causes
        ]
    }

