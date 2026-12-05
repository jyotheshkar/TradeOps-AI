# Future architecture review

The [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) supplies six review lenses for the prototype as it grows. They are not six application layers or a claim of compliance.

| Pillar | Evidence to collect later |
|---|---|
| Operational Excellence | Runnable offline check, trace sample and recovery notes. |
| Security | Tool allowlist, secret redaction and approval boundary. |
| Reliability | Bad-input tests, bounded retries and duplicate-run checks. |
| Performance Efficiency | Measured latency and peak memory on existing hardware. |
| Cost Optimization | Free allowance checks and paid-service defaults disabled. |
| Sustainability | Measure resource consumption; reuse work and avoid avoidable retries. |
