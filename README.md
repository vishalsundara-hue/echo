# Project Echo — Evidence-Based Organisational Intelligence

Enterprise SaaS platform for capturing organisational knowledge, preserving Decision DNA, tracking knowledge decay, replaying incident timelines, and running the **Organisational Foresight Engine** to prevent repeated mistakes.

## Implemented Capabilities

### Frontend (`frontend/`)
- **Design System & App Shell**: Linear/Stripe/Notion-inspired light interface (`#FFFFFF`, `#F8FAFC`, `#2563EB`, `#6366F1`), collapsible sidebar, multi-tenant org selector, global search (`Ctrl+K`), notification drawer, and **DEMO ONLY** role switcher (`Employee`, `Project Manager`, `HR Partner`, `Executive / Admin`).
- **Role-Based Dashboards**:
  - `/employee/dashboard` (My Workspace & HR Partner view)
  - `/manager/dashboard` (Project Overview)
  - `/executive/dashboard` (Organisational Intelligence)
- **3D & 2D Knowledge Map (`/knowledge-graph`)**: Lazy-loaded Three.js + React Three Fiber + Drei 3D graph (`CAUSED`, `RESOLVED_BY`, `DECIDED_IN`, `RELATED_TO`, `SUPERSEDES`, `AFFECTS`, `SUPPORTED_BY`), 2D toggle, hierarchy tree (`Organisation → Project → Folder → Document → Sections`), search/project/type/date filters, camera reset, and node evidence panel.
- **Organisational Knowledge (`/documents`)**: Single & bulk upload modal, ingestion statuses (`Uploaded`, `Processing`, `Approval Pending`, `Published`, `Failed`), human confirmation workflow, retry with OCR fallback, version history, and Knowledge Decay flags (`valid`, `outdated`, `conflicting`, `superseded`, `unverified`).
- **Decision DNA (`/decisions`)**: Rationale, evidence links, rejected alternatives, expected vs actual outcomes, and validity tracking.
- **Incidents & Memory Replay (`/incidents`)**: Chronological reconstruction of incidents across documents, GitHub webhooks, decisions, and solutions.
- **AI Organisational Assistant (`/assistant`)**: Grounded Q&A with pre-retrieval RBAC filtering, citation permission revalidation, clickable citations opening `CitationDrawer`, confidence badges, and explicit insufficient-evidence handling.
- **Foresight Discovery, Alert Centre & GitHub Monitoring (`/alerts`)**: Candidate historical matches (similarity != proof), deduplication, 5 alert types, 6 triage actions with audit trail, feedback capture, and GitHub webhook monitoring.
- **Analytics & Power BI (`/analytics`)**: Recharts visualizations + Power BI integration-ready reporting boundary.
- **Projects (`/projects`)** & **Settings/Governance (`/settings`)**: RBAC matrix, Entra ID boundaries, Adaption Labs dataset approval flow, and Executive security audit logs.

### Backend & Cloud Infrastructure (`backend/`, `infra/azure/`, `.github/workflows/`)
- FastAPI modular monolith with typed Pydantic v2 contracts covering all `/api/v1` endpoints.
- SQLAlchemy 2.0 + `pgvector` multi-tenant schema (`organization_id` isolation on every org-owned table).
- RBAC + resource-level permission service (`filter_context_before_llm` and `revalidate_citations`).
- Organisational Foresight Engine with confidence threshold (`0.72`) and deduplication window.
- Azure Bicep template (Container Apps, PostgreSQL Flexible Server, Key Vault, Service Bus, Private Blob Storage, Application Insights) and GitHub Actions CI/CD workflow.

## Local Execution (Requires Node.js 20+ and Python 3.12+)

```bash
# Frontend
cd frontend
npm install
npm run typecheck
npm test
npm run dev

# Backend
cd backend
pip install -r requirements.txt
pytest -q
uvicorn app.main:app --reload
```
