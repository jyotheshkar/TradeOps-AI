from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from .core import Scenario, replay
from .graph import build_graph

app = FastAPI(title="TradeOps AI", version="0.2.0")
graph = build_graph()


@app.get("/health")
def health():
    return {"mode": "simulation"}


@app.get("/replay/{scenario}")
def simulate(scenario: Scenario, parallel: bool = True):
    if parallel:
        return graph.invoke({"scenario": scenario})["case"]
    return replay(scenario)


app.mount("/", StaticFiles(directory=Path(__file__).resolve().parents[1] / "docs", html=True))
