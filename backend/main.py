
# FastAPI Application
# Multi-Agent Business Process Execution Platform

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from agents.orchestrator import execute_refund_workflow
from agents.audit_agent import get_audit_logs


app = FastAPI(
    title="Multi-Agent Business Process Execution Platform",
    description="API for executing automated refund workflows",
    version="2.0.0"
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://multi-agent-platform-h4zg.vercel.app",
        "https://multi-agent-platform-iota.vercel.app",
    ],
    allow_origin_regex=r"https://.*\.app\.github\.dev",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request Model
class RefundRequest(BaseModel):
    order_id: str


# Home Route
@app.get("/")
def home():
    return {
        "message": "Multi-Agent Platform API is running",
        "version": "2.0.0"
    }


# Health Check
@app.get("/health")
def health():
    return {
        "status": "healthy",
        "database": "not_configured",
        "service": "Multi-Agent Platform"
    }


# Execute Refund Workflow
@app.post("/refund")
def create_refund(request: RefundRequest):

    try:
        result = execute_refund_workflow(request.order_id)
        return result

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# Fetch Audit Logs
@app.get("/audit-logs")
def fetch_audit_logs():

    try:
        return {
            "audit_logs": get_audit_logs()
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
