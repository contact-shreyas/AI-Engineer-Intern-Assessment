
Task 4 — Debugging & Architecture (hallucinations and latency)

- Prompt structure
  - Use a strong system prompt specifying role, constraints, and explicit output schema (JSON Schema). Include short examples (few-shot) and require source attribution when facts are mentioned.
  - Add deterministic post-processing: validate JSON, sanitize outputs, and fall back to safe defaults on parse errors.

- RAG pipeline
  - Keep a vector DB (Pinecone/Weaviate/FAISS) of verified source docs.
  - At request time: retrieve top-K relevant chunks, optionally rerank by an embedding similarity+BM25 hybrid, and include only high-relevance excerpts in the prompt with citations.
  - Limit context length and prefer concise summaries of retrieved text to reduce token costs.

- Caching
  - Implement semantic caching keyed by (normalized prompt template + retrieval tokens hash). Cache final model responses with TTL and serve cached answers for repeated queries.
  - Cache embeddings for docs and user queries to speed retrieval.

- Model selection & config
  - Use cheaper, lower-latency models for synchronous, high-volume tasks and reserve larger models for complex or high-value responses.
  - Tune temperature to near 0 for factual outputs; higher temperature for creative outputs.
  - Consider response streaming for perceived latency improvements.

- System architecture
  - Microservice architecture: API gateway → request validator → retrieval/RAG service → LLM worker pool → response post-processor.
  - Use asynchronous workers with queues for long-running or rate-limited tasks.
  - Add monitoring (Prometheus + Grafana), structured logging, and tracing (OpenTelemetry) to find latency/hallucination hot spots.
  - Implement fallback flows: if retrieval score is low, return a conservative answer or escalate to human review.

References & next steps
- Suggested stack: Node backend, Redis or RabbitMQ, Pinecone/FAISS, OpenAI or other LLM provider, Postgres for metadata, and Sentry/Prometheus for observability.
