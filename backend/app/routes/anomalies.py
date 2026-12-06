
from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services.anomaly_engine import detect_customer_anomaly

router = APIRouter(
    prefix="/anomalies",
    tags=["Anomaly Detection"]
)


class CustomerActivity(BaseModel):
    customer_id: str
    failed_transactions: int = Field(ge=0)
    successful_transactions: int = Field(ge=0)
    login_failures: int = Field(ge=0)
    support_contacts: int = Field(ge=0)
    negative_feedback: int = Field(ge=0)


@router.post("/detect")
def detect_anomaly(data: CustomerActivity):

    customer_data = data.model_dump(
        exclude={"customer_id"}
    )

    result = detect_customer_anomaly(customer_data)

    return {
        "customer_id": data.customer_id,
        **result
    }
