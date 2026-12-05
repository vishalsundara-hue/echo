# Project Echo — API Contract (v1)

Base URL: `/api/v1`  
Content-Type: `application/json` (except multipart uploads)

## Error Envelope
All non-2xx responses return:
```json
{
  "error": {
    "code": "string",
    "message": "string",
    "details": {}
  }
}
```

## 1. Health & System
- `GET /health` -> `200 OK`
  ```json
  { "status": "ok", "database": "connected", "pgvector": true, "llm_configured": true }
  ```

## 2. Documents & Knowledge Ingestion
- `POST /api/v1/documents` — Ingest text/Markdown/JSON document and trigger embedding.
  - Request: `{ "title": "string", "content": "string", "source_type": "doc|rfc|postmortem|note", "team": "string", "metadata": {} }`
  - Response `201 Created`: `{ "id": "uuid", "title": "string", "status": "processing|indexed", "chunk_count": 0, "created_at": "iso8601" }`
- `POST /api/v1/documents/upload` — Multipart file upload (`.txt`, `.md`, `.pdf`, `.json`).
- `GET /api/v1/documents` — List documents (`?team=&status=&limit=20&offset=0`).
- `GET /api/v1/documents/{document_id}` — Document details + chunk metadata.
- `DELETE /api/v1/documents/{document_id}` — Remove document and cascaded chunks.

## 3. Signals & Events
- `POST /api/v1/signals` — Ingest an organisational signal and emit `signal.ingested`.
  - Request:
    ```json
    {
      "event_type": "incident|metric_shift|decision|customer_feedback|roadmap_change",
      "source": "string",
      "team": "string",
      "title": "string",
      "content": "string",
      "severity_hint": "low|medium|high|critical",
      "metadata": {},
      "occurred_at": "iso8601"
    }
    ```
  - Response `202 Accepted`: `{ "id": "uuid", "event_id": "uuid", "status": "queued" }`
- `GET /api/v1/signals` — Query signals (`?team=&event_type=&from=&to=&limit=50`).

## 4. Organisational Foresight Engine
- `GET /api/v1/foresight/insights` — List foresight insights (`?category=&severity=&status=open&limit=20&offset=0`).
  - Item shape:
    ```json
    {
      "id": "uuid",
      "title": "string",
      "summary": "string",
      "category": "risk|opportunity|dependency|drift",
      "severity": "low|medium|high|critical",
      "confidence": 0.84,
      "time_horizon": "immediate|short_term|medium_term|long_term",
      "status": "open|acknowledged|resolved",
      "teams_involved": ["platform", "payments"],
      "evidence": [
        { "chunk_id": "uuid", "document_id": "uuid", "document_title": "string", "excerpt": "string", "score": 0.89 }
      ],
      "created_at": "iso8601"
    }
    ```
- `PATCH /api/v1/foresight/insights/{insight_id}` — Update status (`open|acknowledged|resolved`).
- `POST /api/v1/foresight/analyze` — Trigger on-demand foresight scan over recent signals/chunks; returns `{ "job_id": "uuid", "insights_generated": 0 }`.
- `GET /api/v1/foresight/topology` — Nodes & weighted semantic edges for dashboard / 3D Echo Topology view.

## 5. Grounded RAG Copilot
- `POST /api/v1/copilot/query` — Grounded Q&A over `pgvector` chunks + real LLM synthesis.
  - Request:
    ```json
    {
      "query": "string",
      "filters": { "team": "string", "source_type": "string", "date_from": "iso8601" },
      "top_k": 6
    }
    ```
  - Response `200 OK`:
    ```json
    {
      "answer": "string",
      "grounded": true,
      "citations": [
        { "chunk_id": "uuid", "document_id": "uuid", "title": "string", "team": "string", "excerpt": "string", "similarity": 0.91 }
      ],
      "model": "string",
      "latency_ms": 420
    }
    ```
- `POST /api/v1/copilot/search` — Pure semantic + filter retrieval without LLM generation.
