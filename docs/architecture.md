# Business problem and its technical solution

[View the original diagram](Current_System_Design_Architecture.png) · [Play the walkthrough](https://jyotheshkar.github.io/TradeOps-AI/)

## Why a trade can balance and still be wrong

In the simulated case BRK-10482 the ledger and confirmation represent the same price in pounds and pence. The amount agrees. The client’s fund allocation differs. The analyst must reconstruct the instruction history before deciding whose records need attention.

The [FCA’s T+1 overview](https://www.fca.org.uk/markets/about-t1-settlement) describes the UK transition on 11 October 2027. The demo uses an invented 40-minute review window. It does not calculate market or regulatory deadlines.

## Executable path

1. **Intake.** Construct immutable synthetic trade records. Missing IDs, incompatible identifiers, unknown quote units and non-positive amounts stop the comparison.
2. **Reconcile.** Convert GBX to pounds with decimal arithmetic. Compare instrument, side, quantity, price, fund and settlement label. A clean match exits here.
3. **Investigate.** For a valid mismatch, LangGraph dispatches four functions in the same step. Each returns a distinct key. The join waits for all four.

| Check | Question | Output |
| --- | --- | --- |
| Trade history | What changed, in what order? | Source IDs and four ordered events |
| Instructions | Is there evidence of authority and reconfirmation? | Two simulated proof references or missing values |
| Market reference | Are the two quote units equivalent here? | A decimal comparison and a fixture listing ID |
| Settlement | Which simulated priority applies? | A demonstration threshold and time remaining |

4. **Hold or refer.** The fixture requires all four results, equivalent units and both proof references. In the example, the email alone is insufficient. Even the verified variant only refers the case to an analyst. There is no order entry, account access or write operation.

The baseline and the graph share the same functions. Their parity tests exercise control flow, not independent validation of the business rules.

## Target architecture

The remaining diagram shows a proposed extension. An intake API would retain immutable source IDs, versions and event timestamps. PostgreSQL would store records and graph checkpoints. Retrieval would first filter by case, time and access scope, then rank passages using pgvector.

A LangChain model adapter for NVIDIA Nemotron would draft a recommendation with citations. Read-only MCP tools would expose a narrow set of actions. Tool timeouts, call limits and a typed result schema would constrain the investigation. Model output would have no authority to approve a change.

A separate policy check would reject stale references, missing authority, unsupported amounts or contradictory evidence. An analyst would review the exact proposal and source versions. A later source revision would invalidate that review. Any approved replay would affect a copy only. Operational traces and the decision log would have separate retention and access rules.
