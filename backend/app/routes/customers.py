
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.customer import Customer

router = APIRouter(
    prefix="/customers",
    tags=["Customer Management"]
)


# Database connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# 1. CREATE CUSTOMER
@router.post("/create")
def create_customer(
    customer_data: dict,
    db: Session = Depends(get_db)
):
    existing_customer = db.query(Customer).filter(
        Customer.customer_id == customer_data["customer_id"]
    ).first()

    if existing_customer:
        raise HTTPException(
            status_code=400,
            detail="Customer already exists"
        )

    customer = Customer(**customer_data)

    db.add(customer)
    db.commit()
    db.refresh(customer)

    return {
        "message": "Customer created successfully",
        "customer_id": customer.customer_id
    }


# 2. GET CUSTOMER BY ID
@router.get("/{customer_id}")
def get_customer(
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

    return {
        "customer_id": customer.customer_id,
        "failed_transactions": customer.failed_transactions,
        "successful_transactions": customer.successful_transactions,
        "login_failures": customer.login_failures,
        "support_contacts": customer.support_contacts,
        "negative_feedback": customer.negative_feedback
    }


# 3. GET ALL CUSTOMERS
@router.get("/")
def get_all_customers(
    db: Session = Depends(get_db)
):
    customers = db.query(Customer).all()

    return [
        {
            "customer_id": customer.customer_id,
            "failed_transactions": customer.failed_transactions,
            "successful_transactions": customer.successful_transactions,
            "login_failures": customer.login_failures,
            "support_contacts": customer.support_contacts,
            "negative_feedback": customer.negative_feedback
        }
        for customer in customers
    ]
