# AWS Well-Architected Framework · design checklist

Design goals for the starter. No AWS deployment or formal review is claimed.

| Pillar | Initial implementation | Next acceptance check |
| --- | --- | --- |
| Operational excellence | Repeatable CLI and tests | Trace one failed incident through recovery |
| Security | Read-only simulation, no keys required | Deny writes without version-specific approval |
| Reliability | Explicit escalation and deterministic replay | Recover after a crash without duplicate updates |
| Performance efficiency | Small in-memory scenario | Benchmark solver latency at 5, 20 and 50 engineers |
| Cost optimisation | Offline demo with zero model calls | Enforce inference budgets and disable paid fallback |
| Sustainability | No continuous polling or background inference | Cache snapshots and measure calls per incident |
