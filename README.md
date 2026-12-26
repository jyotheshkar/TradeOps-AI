# TubeOps AI | London Tube Multi-Agent Orchestration

**Independent AI engineering project · In development · v0.1**

When the Central line stops, which customer appointments are exposed, and who can still reach them on time? TubeOps helps a field service dispatcher review qualified replacements and see the potential cost of leaving the original schedule in place.

**Working today** — Offline incident replay, a deterministic assignment baseline, a FastAPI dashboard and automated tests. All people, penalties, service conditions and travel times are fictional. This is an independent learning project. No live journeys, AI decisions or external ticket changes yet.

## Try it in 60 seconds

Open the project root in VS Code Insiders. Use Python 3.11 or 3.12 from the integrated terminal. No dependencies, network or accounts are required for the CLI.

```powershell
python -m tubeops
python -m tubeops normal
python -m tubeops both
python -m unittest discover -s tests -v
```

| Scenario | Dispatcher decision | Estimated penalty before → after |
| --- | --- | --- |
| normal | Keep Asha and Maya | £0 → £0 |
| central | Send Noah from Bank via Moorgate instead of Asha | £450 → £0 |
| both | Send Noah and escalate the Canary Wharf ticket | £600 → £150 |

These are simulated amounts for a single 08:30 dispatch round. The dashboard test skips if its optional packages are missing.

## Open the dashboard

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn tubeops.api:app --reload
```

Visit [Morning dispatch](http://127.0.0.1:8000) and switch incidents. Inspect [API docs](http://127.0.0.1:8000/docs). Stop with Ctrl+C. In VS Code select the .venv interpreter to use the dashboard launch configuration.

Alternatively run `docker compose up --build` with Docker installed. Stop with `docker compose down`.

## Build the AI layer

**Current tech stack** — Python, FastAPI, HTTPX, unittest, Docker Compose configuration and VS Code launch profiles.

**Planned** — TfL Unified API, LangChain, LangGraph, LangSmith, NVIDIA Nemotron LLM, RAG, MCP, PostgreSQL and Google OR-Tools. Development aims to follow the six pillars of the AWS Well-Architected Framework. No AWS account is required.

1. [First push and development guide](docs/development.md)
2. [Architecture and agent contracts](docs/architecture.md)
3. [Six-pillar engineering checklist](docs/well_architected.md)

Start by making one change you can explain. Keep the deterministic baseline intact so you can measure what the agents improve.
