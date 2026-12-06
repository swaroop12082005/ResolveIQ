
from fastapi import FastAPI
from app.routes.predictions import router as prediction_router
from app.routes.anomalies import router as anomaly_router
from app.routes.root_causes import router as root_cause_router  
from app.routes.recommendations import router as recommendation_router
from app.routes.customers import router as customer_router
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(
    title="ResolveIQ",
    description="Predictive Customer Failure Intelligence Platform",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "project": "ResolveIQ",
        "message": "Predictive Customer Intelligence API is running",
        "status": "Running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "ResolveIQ"
    }


app.include_router(prediction_router)
app.include_router(anomaly_router)
app.include_router(root_cause_router)
app.include_router(recommendation_router)
app.include_router(customer_router)
