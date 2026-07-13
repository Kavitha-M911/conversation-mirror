"""
Conversation Mirror - FastAPI backend entrypoint.

Run with:
    uvicorn main:app --reload --port 8000
"""
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from database.db import init_db
from api import upload, analyze, history, report

load_dotenv()

app = FastAPI(
    title="Conversation Mirror API",
    description="Analyze conversation transcripts/audio and return communication feedback.",
    version="1.0.0",
)

# ---- CORS ----
origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- Routers ----
app.include_router(upload.router, tags=["Upload"])
app.include_router(analyze.router, tags=["Analyze"])
app.include_router(history.router, tags=["History"])
app.include_router(report.router, tags=["Report"])


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/")
def root():
    return {"status": "ok", "service": "Conversation Mirror API"}


@app.get("/health")
def health():
    return {"status": "healthy"}
