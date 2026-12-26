# Start in VS Code Insiders

## First push

Use a fresh Git clone from GitHub's Code menu. A downloaded ZIP has no Git history or origin. If you started in a ZIP, clone into a separate folder and copy only your edited source files into the clone. Never copy .git, secrets or a virtual environment. Keep any older local project with uncommitted work separate.

Open the clone and run:

```powershell
git remote -v
git status
git switch -c learning/first-replay
python -m tubeops both
```

In docs/learning-log.md replace the prompt with your observation. Save the file. Run:

```powershell
python -m unittest discover -s tests -v
git add docs/learning-log.md
git diff --cached
git commit -m "Document my first incident replay"
git push -u origin learning/first-replay
```

Sign in to GitHub if prompted. Verify the branch on GitHub. A push to this branch leaves main unchanged. Open a pull request when ready.

## Learning milestones

1. **Python and tests** — Read tubeops/core.py. Add a deadline test for a trip arriving exactly on time. Explain why the current comparison accepts it.
2. **Observability** — Capture scenario ID, duration, penalties and exception type locally. Add opt-in LangSmith tracing with a strict usage budget. Keep client details out of traces.
3. **TfL** — Write a read-only line status adapter. Test timeouts, stale data and partial suspensions with fixtures. Never translate an unknown status into normal service. Review [TfL terms](https://tfl.gov.uk/info-for/open-data-users/) before redistributing data.
4. **LangGraph** — Model incident, impact, options, plan and review as typed state. Use a checkpoint and interrupt before any simulated write. Prove a restart cannot duplicate a ticket.
5. **LangChain and Nemotron** — Give the model bounded read-only tools. Require structured responses with evidence IDs. Reject unverified routes and costs. Keep a fake model for free tests.
6. **RAG and policy** — Retrieve mock contracts by customer and revision. Test conflicting documents, missing evidence and embedded instructions. Escalate uncertainty.
7. **Optimisation** — Replace exhaustive enumeration with OR-Tools for larger datasets. Compare results with the tiny baseline. Add PostgreSQL and MCP only when persistence and tool sharing are needed.

For every milestone add a failing test first, implement one feature, run the suite and record what you learned. Keep secrets outside Git. Never paste credentials into issues, traces or commits.
