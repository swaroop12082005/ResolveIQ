
import pandas as pd
from pathlib import Path
from sklearn.ensemble import IsolationForest

# Locate the historical customer dataset
BASE_DIR = Path(__file__).resolve().parents[2]
DATA_PATH = BASE_DIR / "data" / "customer_activity.csv"

# Features used for anomaly detection
FEATURES = [
    "failed_transactions",
    "successful_transactions",
    "login_failures",
    "support_contacts",
    "negative_feedback"
]

# Load historical customer activity
historical_data = pd.read_csv(DATA_PATH)

# Train the anomaly detection model
anomaly_model = IsolationForest(
    n_estimators=100,
    contamination=0.05,
    random_state=42
)

anomaly_model.fit(historical_data[FEATURES])


def detect_customer_anomaly(customer_data):

    # Convert incoming data into a DataFrame
    data = pd.DataFrame(
        [customer_data],
        columns=FEATURES
    )

    # Predict whether activity is normal or unusual
    prediction = anomaly_model.predict(data)

    # Calculate anomaly score
    score = anomaly_model.decision_function(data)[0]

    is_anomaly = prediction[0] == -1

    if is_anomaly:
        message = "Unusual customer activity detected"
    else:
        message = "Customer activity appears normal"

    return {
        "is_anomaly": bool(is_anomaly),
        "anomaly_score": round(float(score), 4),
        "message": message
    }
