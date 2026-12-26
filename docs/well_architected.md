# Engineering review

This project uses the six AWS Well-Architected pillars as design questions. No cloud deployment is required to run the investigation.

| Pillar | Current control | Next test or design task |
| --- | --- | --- |
| Operational excellence | Named scenarios and repeatable tests | Record source versions, routes and tool failures in a case log. |
| Security | Synthetic fixtures and read-only replay | Restrict tools by case and role. Test untrusted instructions in documents. |
| Reliability | Compare graph and baseline outcomes | Interrupt a check, restore its checkpoint and reject stale evidence. |
| Performance efficiency | Early exits and parallel investigation | Compare median and tail latency against sequential checks. |
| Cost optimisation | No hosted model calls in the replay | Set and test per-case tool and inference budgets. |
| Sustainability | Exact matches skip investigation | Track unnecessary retrievals and model calls per resolved case. |
