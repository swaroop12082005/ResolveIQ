
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.ml.predict import predict_customer_risk
from app.database import SessionLocal
from app.models.customer import Customer

router = APIRouter(
    prefix="/predictions",
    tags=["Customer Predictions"]
)


class CustomerActivity(BaseModel):
    customer_id: str
    failed_transactions: int = Field(ge=0)
    successful_transactions: int = Field(ge=0)
    login_failures: int = Field(ge=0)
    support_contacts: int = Field(ge=0)
    negative_feedback: int = Field(ge=0)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Existing POST prediction API
@router.post("/customer-risk")
def customer_risk(data: CustomerActivity):

    customer_data = data.model_dump(
        exclude={"customer_id"}
    )

    result = predict_customer_risk(customer_data)

    return {
        "customer_id": data.customer_id,
        **result
    }


# New GET prediction API using PostgreSQL
@router.get("/customer-risk/{customer_id}")
def predict_saved_customer_risk(
    customer_id: str,
    db: Session = Depends(get_db)
):
    customer = db.query(Customer).filter(
        Customer.customer_id == customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    customer_data = {
        "failed_transactions": customer.failed_transactions,
        "successful_transactions": customer.successful_transactions,
        "login_failures": customer.login_failures,
        "support_contacts": customer.support_contacts,
        "negative_feedback": customer.negative_feedback
    }

    result = predict_customer_risk(customer_data)

    return {
        "customer_id": customer.customer_id,
        **result
    }
