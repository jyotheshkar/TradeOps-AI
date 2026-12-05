# Architecture: Node 0.0 — Autonomous User Agent

**Status:** Concept only. This document does not design or implement later nodes.

The planned Monday 09:00 trigger starts a run; the deployment time zone remains to be confirmed. The run loads a versioned channel context, gathers public trend evidence, examines observable patterns from The Infographics Show, proposes original ideas, selects one with reasons, and generates a validated production_brief.md for a later node.

Use one LangChain agent with bounded, read-only tools. Treat website content as untrusted evidence, never instructions. Record source URLs and retrieval dates. Separate observed facts, interpretation and hypotheses; avoid inferring competitor-private analytics or downloading competitor media. Use original scripts and assets. Use a deterministic Markdown output adapter after structured validation. Introduce LangGraph only when explicit orchestration or durable state becomes necessary.

**Future release authority:** Node 0.0 cannot publish. A later owner decision must bind to the exact media, metadata, destination and schedule for one episode and its Shorts. If those change, request fresh approval. At 72 hours with no decision, ask for feedback without publishing. A retry must not create duplicate effects. No OAuth or account connection is needed for this scaffold.

## References

- [OpenAI Agents SDK docs](https://openai.github.io/openai-agents-python/) and [official repository](https://github.com/openai/openai-agents-python): use clear tool contracts, structured outputs, guardrails, bounded runs, explicit authority and traces as design references; no SDK runtime dependency.
- [LangChain](https://docs.langchain.com/oss/python/langchain/overview) for the initial agent; [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) when orchestration earns its complexity; [LangSmith observability](https://docs.langchain.com/langsmith/observability) for the first guided exercise.
- [YouTube Developer Policies](https://developers.google.com/youtube/terms/developer-policies): check permitted data use before integrating any APIs.
