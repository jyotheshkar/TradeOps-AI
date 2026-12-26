# Dispatch architecture

## Running baseline

The CLI and dashboard both call the pure plan function. The input is one named scenario. Each engineer can serve at most one ticket in this round. The planner filters for skill, listed journey and deadline, then ranks assignments by unserved penalties, reassignment count and total journey minutes in that order. Missing sample routes trigger escalation. This limited catalogue cannot establish that no real journey exists.

The baseline assumes at least as many engineers as jobs, a single simultaneous dispatch round, fixed penalties and whole-line incidents. Enumeration scales poorly. Before extending it, add explicit unassigned choices and handle partial closures, buffers and multi-stop schedules.

## Planned LangGraph workflow

```mermaid
flowchart TD
    A[Status snapshot] --> B[Impact agent]
    B --> C[Route tools]
    B --> D[Policy retrieval agent]
    C --> E[Assignment solver]
    D --> E
    E --> F[Plan validator]
    F --> G{Human review}
    G -->|Approve| H[Recheck incident and plan version]
    G -->|Reject| I[Record decision]
    H -->|Current| J[Simulated ticket update]
    H -->|Stale| A
```

| Boundary | Contract |
| --- | --- |
| Impact agent | Takes snapshot ID and ticket IDs. Returns affected legs with evidence and timestamp. |
| Policy agent | Returns source clause IDs, constraints and unresolved conflicts. Cannot change tickets. |
| Solver | Takes verified journeys and qualifications. Computes costs in code. |
| Reviewer | Approves a specific version. Any changed input invalidates approval. |
| Executor | Accepts one idempotency key per incident, ticket and approved version. Stores a receipt. |

Compare original schedule, deterministic baseline and agent-assisted plan on identical held-out incidents. Report invalid routes, unsupported claims, missed appointments, review time, tool calls, latency and cost. Separate simulated exposure from measured savings.
