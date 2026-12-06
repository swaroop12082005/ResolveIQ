
from sqlalchemy import Column, Integer, String
from app.database import Base

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(String, unique=True, index=True)
    failed_transactions = Column(Integer, default=0)
    successful_transactions = Column(Integer, default=0)
    login_failures = Column(Integer, default=0)
    support_contacts = Column(Integer, default=0)
    negative_feedback = Column(Integer, default=0)
