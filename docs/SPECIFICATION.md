# Project Echo — Product Specification

## 1. Overview
Project Echo is an AI-native **Organisational Foresight & Knowledge Intelligence** platform. It ingests internal organisational signals (documents, updates, incidents, metrics, decisions), indexes them semantically in PostgreSQL + `pgvector`, and runs an **event-driven Organisational Foresight Engine** to surface emerging risks, cross-team dependencies ("echoes"), trend trajectories, and grounded executive Q&A via RAG.

## 2. Core Principles
- **Grounded Intelligence**: All RAG answers and foresight briefs cite real stored documents/signals. Missing context is reported explicitly; AI responses are never fabricated.
- **Event-Driven Foresight**: Signal ingestion emits domain events that trigger asynchronous embedding, clustering, anomaly/drift detection, and foresight synthesis.
- **Incremental Delivery**: Modular backend and frontend slices built and tested independently.

## 3. Core Modules & Scope

### M1. Foundation & Data Layer
- FastAPI service with health checks, structured config, and SQLAlchemy/asyncpg + Alembic migrations.
- PostgreSQL + `pgvector` schema for workspaces, documents, chunks (with vector embeddings), signals/events, foresight briefs, and audit logs.

### M2. Ingestion & Embedding Pipeline
- Upload/ingest Markdown, plain text, PDF, and structured JSON signals.
- Deterministic chunking with overlap and metadata preservation (source, team, timestamp, tags).
- Real embeddings generated locally via `sentence-transformers` (default `all-MiniLM-L6-v2`, 384-dim) and stored in `pgvector`.

### M3. RAG & Grounded Copilot
- Hybrid retrieval: `pgvector` cosine similarity search + metadata filters (source, team, date range).
- Real LLM integration (Azure OpenAI / OpenAI-compatible API via environment configuration) returning cited answers, confidence/grounding metadata, and source snippets.

### M4. Event-Driven Organisational Foresight Engine
- Domain event bus (in-process async dispatcher for local dev; Azure Service Bus / Event Grid adapter ready for cloud).
- Event types: `signal.ingested`, `chunk.embedded`, `pattern.detected`, `foresight.generated`.
- Pipeline:
  1. Detect recurring themes, velocity spikes, sentiment/risk shifts, and cross-team semantic overlap ("echoes").
  2. Persist **Foresight Insights** (title, category: `risk | opportunity | dependency | drift`, severity, confidence, horizon, evidence chunk IDs).
  3. Generate executive synthesis via LLM grounded strictly in matched evidence.

### M5. Frontend Workspace (React + TypeScript)
- **Overview Dashboard**: Signal velocity, active foresight alerts, category breakdown (Recharts).
- **Foresight Explorer**: Filterable insights feed, evidence drawer with cited chunks, status workflow (`open | acknowledged | resolved`).
- **Signal & Knowledge Base**: Document/signal ingestion UI, chunk/indexing status, search.
- **Echo Copilot**: Grounded RAG Q&A interface with inline citations and source inspection.
- **Organisational Echo Topology** *(Three.js)*: Optional 3D interactive force/cluster graph visualizing cross-team semantic echoes and foresight clusters where 2D charts are insufficient.

## 4. Non-Functional Requirements
- **Security**: No hardcoded secrets; all keys loaded from environment / Azure Key Vault.
- **Observability**: Structured JSON logging, request IDs, health/readiness endpoints.
- **Testing**: Unit and integration tests (`pytest` for backend, `vitest` for frontend) run per module.
