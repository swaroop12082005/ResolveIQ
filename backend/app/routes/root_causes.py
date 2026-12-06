
from fastapi import APIRouter
from app.services.root_cause_engine import analyze_root_causes

router = APIRouter(
    prefix="/root-causes",
    tags=["Root Cause Analysis"]
)

@router.get("/analyze")
def get_root_causes():
    return analyze_root_causes()
