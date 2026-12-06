
from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services.recommendation_engine import generate_recommendations

router = APIRouter(
    prefix="/recommendations",
    tags=["Recommendation Engine"]
)

class CustomerActivity(BaseModel):
    customer_id: str
    failed_transactions: int = Field(ge=0)
    successful_transactions: int = Field(ge=0)
    login_failures: int = Field(ge=0)
    support_contacts: int = Field(ge=0)
    negative_feedback: int = Field(ge=0)

@router.post("/generate")
def get_recommendations(data: CustomerActivity):
    customer_data = data.model_dump(exclude={"customer_id"})
    result = generate_recommendations(customer_data)

    return {
        "customer_id": data.customer_id,
        **result
    }
