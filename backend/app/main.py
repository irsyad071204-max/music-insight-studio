from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import tracks
from seed_data import generate_multigen_dataset

DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "popular_tracks.csv"
if not DATA_FILE.exists():
    generate_multigen_dataset()

app = FastAPI(
    title="Gen-Z & Multi-Gen Music Insight Studio API",
    description="API Analitik Karakteristik Audio & Profil 120 Lagu Populer Indonesia & Global",
    version="1.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tracks.router)


@app.get("/")
def root():
    return {
        "status": "online",
        "service": "Gen-Z & Multi-Gen Music Insight Studio API",
        "docs": "/docs",
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "dataset_ready": DATA_FILE.exists(),
    }
