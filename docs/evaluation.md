# Evaluation plan

Run the same unseen cases through the rules baseline, a single-agent implementation and the supervised workflow once those model integrations exist. Keep variants of a single trade together when splitting the data. Have a reviewer label the expected discrepancy, required evidence and permitted route before running the comparison.

| Question | Measure |
| --- | --- |
| Did we find the correct breaks? | Precision and recall by discrepancy type, including pure GBP and GBX unit differences. |
| Can a reviewer verify the explanation? | Fraction of factual claims supported by the cited source version. |
| Would a change bypass review? | Count missing-authority cases incorrectly cleared, stale evidence accepted and unapproved writes. Inspect every failure. |
| Does orchestration help? | Median review time, tail latency and cost per resolved case with identical inputs and budgets. |

The included scenarios are regression fixtures. They do not establish model accuracy, financial savings or operational readiness.
