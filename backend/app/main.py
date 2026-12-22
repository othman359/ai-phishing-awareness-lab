import os

from backend.app.routes.ai_message_lab import router as ai_message_lab_router
from backend.app.models.ai_scenario import AIScenario
from backend.app.routes.auth import router as auth_router
from backend.app.routes.participant_auth import router as participant_auth_router
from backend.app.routes.dashboard import router as dashboard_router
from backend.app.routes.quiz import router as quiz_router
from backend.app.models.question import Question
from backend.app.models.quiz_attempt import QuizAttempt
from backend.app.models.quiz_answer import QuizAnswer
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from backend.app.database import Base, engine
from backend.app.models.participant import Participant
from backend.app.routes.participants import router as participants_router

# Création des tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Phishing Awareness Lab",
    description="AI-powered cybersecurity awareness platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_origins=[
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:8080,http://127.0.0.1:8080"
        ).split(",") if origin.strip()
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connexion des routes Participants
app.include_router(ai_message_lab_router)
app.include_router(participants_router)
app.include_router(quiz_router)
app.include_router(dashboard_router)
app.include_router(auth_router)
app.include_router(participant_auth_router)
@app.get("/")
def home():
    return {
        "project": "AI Phishing Awareness Lab",
        "status": "running",
        "message": "Welcome to our cybersecurity awareness platform"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "FastAPI"
    }


@app.get("/db-status")
def database_status():
    return {
        "database": "SQLite",
        "status": "connected",
        "tables": list(Base.metadata.tables.keys())
    }


# Serve the lab UI from the API origin for local use.
frontend_dir = Path(__file__).resolve().parents[2] / "frontend"
if frontend_dir.is_dir():
    app.mount("/ui", StaticFiles(directory=frontend_dir, html=True), name="ui")
