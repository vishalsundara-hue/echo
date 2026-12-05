# Project Echo — System Architecture

## 1. High-Level Architecture

```
+-------------------------------------------------------------------+
|                        Frontend (React / Vite)                    |
|  Dashboard | Foresight Explorer | Knowledge Base | Echo Copilot   |
|  Tailwind + shadcn/ui + Lucide + Recharts + Three.js (Topology)   |
+---------------------------------+---------------------------------+
                                  | HTTPS / REST (+ SSE for streaming)
                                  v
+-------------------------------------------------------------------+
|                     Backend API (Python / FastAPI)                |
|  API v1 Routers  |  Auth/Config  |  Validation (Pydantic v2)      |
+--------+------------------+-------------------+-------------------+
         |                  |                   |
         v                  v                   v
+----------------+ +------------------+ +---------------------------+
| RAG & LLM Svc  | | Embedding Svc    | | Event-Driven Foresight    |
| - Vector +     | | - Sentence       | |   Engine                  |
|   filter query | |   Transformers   | | - Async Event Bus         |
| - Real LLM     | | - Chunking       | | - Pattern/Echo Detector   |
|   (Azure/OAI)  | |                  | | - Insight Synthesizer     |
+--------+-------+ +--------+---------+ +-------------+-------------+
         |                  |                         |
         +------------------+-------------------------+
                            |
                            v
+-------------------------------------------------------------------+
|              PostgreSQL + pgvector (Flexible Server)              |
|  documents | document_chunks (vector) | signals | foresight_items |
+-------------------------------------------------------------------+
```

## 2. Repository Structure

```
project-echo/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # FastAPI route modules
│   │   ├── core/            # Settings, logging, exceptions
│   │   ├── db/              # Engine, session, base models
│   │   ├── models/          # SQLAlchemy ORM + pgvector models
│   │   ├── schemas/         # Pydantic v2 request/response DTOs
│   │   ├── services/
│   │   │   ├── embeddings/  # Sentence Transformers wrapper & chunker
│   │   │   ├── llm/         # Provider-agnostic real LLM client
│   │   │   ├── rag/         # Retrieval & grounded prompt builder
│   │   │   └── foresight/   # Event bus, detectors, insight generator
│   │   └── workers/         # Background event consumers
│   ├── migrations/          # Alembic migrations
│   └── tests/               # Pytest unit & integration tests
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/ui/   # shadcn/ui primitives
│       ├── features/        # Domain views (dashboard, signals, foresight, knowledge, copilot)
│       ├── hooks/
│       ├── lib/
│       ├── pages/
│       ├── services/        # Typed API client
│       └── types/
├── docs/                    # Specification, architecture, API contract, design system
└── infra/azure/             # Azure deployment templates & configs
```

## 3. Data Model (Core Entities)
- **`documents`**: `id`, `title`, `source_type`, `team`, `content_hash`, `status`, `metadata_json`, `created_at`
- **`document_chunks`**: `id`, `document_id` (FK), `chunk_index`, `content`, `embedding vector(384)`, `metadata_json`, `created_at`
- **`signals`**: `id`, `event_type`, `source`, `team`, `payload_json`, `severity_hint`, `occurred_at`, `processed_at`
- **`foresight_insights`**: `id`, `title`, `summary`, `category`, `severity`, `confidence`, `time_horizon`, `status`, `evidence_chunk_ids`, `signal_ids`, `created_at`, `updated_at`
- **`foresight_events`**: `id`, `event_type`, `aggregate_id`, `payload_json`, `status`, `created_at` (outbox/audit log)

## 4. Event-Driven Foresight Flow
1. `POST /api/v1/signals` or `POST /api/v1/documents` persists raw record and emits `signal.ingested` / `document.ingested`.
2. Background worker chunks content, computes Sentence Transformer embeddings, stores in `document_chunks`, and emits `chunk.embedded`.
3. Foresight detector queries recent embeddings (`pgvector` nearest neighbors across distinct teams/sources) to find emerging clusters, velocity spikes, and cross-team echoes.
4. When thresholds are met, the engine invokes the LLM client to synthesize a grounded `foresight_insight` referencing exact `document_chunks` and emits `foresight.generated`.

## 5. Microsoft Azure Deployment Mapping
- **Compute**: Azure Container Apps (backend API + worker, frontend static/Nginx container) or Azure Static Web Apps (frontend).
- **Database**: Azure Database for PostgreSQL Flexible Server with `vector` (`pgvector`) extension enabled.
- **AI / LLM**: Azure OpenAI Service (chat completions) + local/containerized Sentence Transformers for embeddings.
- **Messaging & Storage**: Azure Service Bus (production event bus replacing in-process queue) + Azure Blob Storage (raw document artifacts).
- **Secrets**: Azure Key Vault with Managed Identity.
