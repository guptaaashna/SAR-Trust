from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from live_state import get_state

app = FastAPI(
    title="SAR-Trust API",
    description="Live monitoring and trust assessment API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"]
)


@app.get("/")
def home():

    return {
        "project": "SAR-Trust",
        "api_status": "ONLINE"
    }


@app.get("/api/health")
def health():

    return {
        "backend": "ONLINE",
        "communication": get_state()["communication_status"]
    }


@app.get("/api/telemetry")
def telemetry():

    return get_state()


@app.get("/api/models")
def models():

    return get_state()["model_status"]