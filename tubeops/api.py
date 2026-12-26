from pathlib import Path
from fastapi import FastAPI
from fastapi.responses import FileResponse
from .core import Incident, plan

app = FastAPI(title="TubeOps AI", version="0.1.0")


@app.get("/")
def dashboard():
    return FileResponse(Path(__file__).with_name("index.html"))


@app.get("/health")
def health():
    return {"status": "ok", "mode": "simulation"}


@app.get("/replay/{incident}")
def replay(incident: Incident):
    return plan(incident)
