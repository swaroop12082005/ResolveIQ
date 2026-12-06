# ResolveIQ – AI-Powered Customer Intelligence Platform

ResolveIQ is an intelligent customer operations platform designed to help businesses identify customer risks, investigate behavioural patterns, detect anomalies and take proactive actions using data-driven insights.

The platform brings customer intelligence, predictive analytics and operational insights together in one unified dashboard.

## Key Features

### 1. Intelligence Overview
- Unified customer intelligence dashboard
- Customer risk distribution
- High-risk customer watchlist
- Key customer activity indicators

### 2. Customer 360
- Unified customer profile
- Customer risk assessment
- Transaction activity overview
- Support interaction indicators
- Customer behavioural signals

### 3. Risk Analytics
- Predictive customer complaint risk
- Risk classification
- Complaint probability insights
- Recommended actions

### 4. Anomaly Detection
- Identify unusual customer activity
- Analyse transaction and login failure signals
- Anomaly scoring

### 5. Root Cause Analysis
- Identify recurring complaint patterns
- Analyse contributing customer issues
- Understand operational trends

### 6. AI Recommendations
- Generate preventive customer actions
- Prioritise identified issues
- Support proactive customer operations

### 7. Additional Intelligence Modules
- Incident Intelligence
- Retention Intelligence
- Customer Segmentation
- Customer Records
- Customer Value
- Customer Behaviour
- Transactions
- Payment Failures
- Fraud Signals
- Customer Journey
- SLA Monitoring
- Support Performance
- Alert Centre
- Business Insights
- Model Monitoring

## Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Python
- FastAPI
- Uvicorn

**Machine Learning & Analytics**
- Python
- Scikit-learn
- Predictive Analytics
- Anomaly Detection
- Data Analysis

## Project Structure

```text
ResolveIQ/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── ml/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── services/
│   ├── data/
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/swaroop12082005/ResolveIQ.git
cd ResolveIQ
```

### 2. Setup Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload --port 8002
```

Backend API:

`http://127.0.0.1:8002`

Interactive API documentation:

`http://127.0.0.1:8002/docs`

### 3. Setup Frontend

Open a second terminal:

```bash
cd ResolveIQ/frontend
npm install
npm run dev
```

Open the frontend:

`http://localhost:5173`

## Project Objective

ResolveIQ aims to transform customer data into actionable intelligence by combining predictive risk analytics, anomaly detection, root cause analysis and intelligent recommendations.

The goal is to help organisations move from reactive customer support towards proactive customer operations.

## Author

**Swaroop S**

GitHub: https://github.com/swaroop12082005

LinkedIn: https://www.linkedin.com/in/swaroop-salitha/

---

*ResolveIQ – Understand Customer Risk. Act Before It Escalates.*
