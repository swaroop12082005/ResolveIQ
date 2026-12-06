
import joblib
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "artifacts" / "customer_risk_model.pkl"
FEATURE_PATH = BASE_DIR / "artifacts" / "features.pkl"

# Load the trained ML model
model = joblib.load(MODEL_PATH)
features = joblib.load(FEATURE_PATH)


def predict_customer_risk(customer_data):

    data = pd.DataFrame(
        [customer_data],
        columns=features
    )

    probability = model.predict_proba(data)[0][1]

    if probability >= 0.70:
        risk_level = "HIGH"
    elif probability >= 0.40:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    if customer_data["failed_transactions"] >= 3:
        action = "Investigate repeated transaction failures"
    elif customer_data["login_failures"] >= 3:
        action = "Investigate repeated login failures"
    elif customer_data["negative_feedback"] >= 2:
        action = "Contact customer and review negative feedback"
    elif customer_data["support_contacts"] >= 2:
        action = "Review repeated customer support interactions"
    else:
        action = "Continue monitoring customer activity"

    return {
        "complaint_probability": round(float(probability), 4),
        "risk_level": risk_level,
        "recommended_action": action
    }
