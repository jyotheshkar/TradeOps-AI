# TradeOps AI | UK Capital Markets Multi-Agent Orchestration

**Independent AI engineering project · In development · December 2026**

A bank books **£850,000** of shares to Fund A. The broker confirms Fund B. Both records agree on the price and quantity. Can an analyst verify who authorised the change?

[**Play the 3D walkthrough ↗**](https://jyotheshkar.github.io/TradeOps-AI/) · [Full-resolution diagram](docs/Current_System_Design_Architecture.png) · [Run the case](#run-the-case) · [Engineering guide](docs/development.md)

<a href="https://jyotheshkar.github.io/TradeOps-AI/">
  <picture>
    <source media="(max-width: 767px)" srcset="docs/architecture-mobile.svg">
    <img src="docs/architecture.svg" width="100%" alt="TradeOps AI. Four sources feed a rules check. A fund mismatch triggers four parallel investigations. The case awaits evidence before an analyst can authorise a correction.">
  </picture>
</a>

## Business problem and its technical solution

The [UK move to T+1 settlement](https://www.fca.org.uk/markets/about-t1-settlement) shortens the time available to resolve differences between trading records. An operations analyst may need to reconstruct a sequence of instructions across a ledger, a confirmation and a client email. A more recent instruction can still lack evidence of authority.

TradeOps separates the question **“Do these records agree?”** from **“What evidence would justify a change?”** Python compares exact amounts and routes the exception. LangGraph runs independent checks in parallel. A human owns the decision.

### Case BRK-10482

| Time | Source | What the analyst can establish |
| --- | --- | --- |
| 09:15 | Client instruction v1 | The original allocation names Fund B. |
| 09:42 | Client email v2 | The email requests Fund A. The sender’s authority is unresolved. |
| 09:45 | Bank booking v2 | The ledger now shows Fund A. |
| 09:50 | Broker confirmation v1 | The broker still reports Fund B. |

At 100,000 shares, £8.50 and 850 pence give the same **£850,000 trade value**. The discrepancy concerns the allocation. There is no evidence of a monetary loss.

**Decision — await evidence.** Verify the sender’s authority and obtain the latest broker allocation. Preserve the original records. The replay never applies corrections.

### What runs today

| Layer | Implementation |
| --- | --- |
| Comparison | [Python baseline](tradeops/core.py) checks identifiers, normalises GBP and GBX with decimal arithmetic and compares trade fields. |
| Investigation | [LangGraph workflow](tradeops/graph.py) fans out to four deterministic checks and joins the findings at an evidence checkpoint. The checks use synthetic fixtures. |
| Review | Missing evidence puts the case on hold. The verified scenario stops at analyst review. |
| Interface | [FastAPI](tradeops/api.py) serves read-only replay endpoints locally. The [Three.js viewer](docs/index.html) illustrates the design with a scripted example, independent of the API. |

The poster includes **planned capabilities**. NVIDIA Nemotron, LangChain model calls, document retrieval with PostgreSQL and pgvector, MCP tools, durable checkpoints, LangSmith tracing and an approval interface remain design work. The demo uses no live financial records or model credentials.

## Run the case

Use Python 3.12. The baseline uses the standard library.

```sh
python -m tradeops break
```

| Scenario | What changes | Result |
| --- | --- | --- |
| `break` | The instruction is unverified | `awaiting_evidence` |
| `matched` | Both records name Fund A | `matched` |
| `invalid` | A trade ID is missing | `data_quality` |
| `verified` | Synthetic proof records are present | `analyst_review` |

Install the optional stack inside a virtual environment for parallel replay and the API.

```sh
python -m pip install -r requirements.txt
python -m tradeops break --graph
python -m pytest -q
python -m uvicorn tradeops.api:app --reload
```

Open [the local walkthrough](http://127.0.0.1:8000/), [case JSON](http://127.0.0.1:8000/replay/break) or [API documentation](http://127.0.0.1:8000/docs). Docker users can run `docker compose up --build`.

## Engineering notes

- [System boundaries and investigation contracts](docs/architecture.md)
- [Development and animation build](docs/development.md)
- [Six AWS Well-Architected pillars](docs/well_architected.md)
- [Evaluation plan](docs/evaluation.md)
