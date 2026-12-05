# Project Echo

<p align="center">
  <b>AI-Powered Evidence-Based Organisational Intelligence</b><br/>
  Organisational Memory · Decision Intelligence · Proactive Knowledge Discovery
</p>

<p align="center">
  <img alt="React frontend" src="https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black"/>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Typed_UI-3178C6?logo=typescript&logoColor=white"/>
  <img alt="Vite" src="https://img.shields.io/badge/Vite-Build_Tool-646CFF?logo=vite&logoColor=white"/>
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-Design_System-06B6D4?logo=tailwindcss&logoColor=white"/>
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-3D_Knowledge_Graph-black?logo=threedotjs"/>
  <img alt="FastAPI planned backend" src="https://img.shields.io/badge/FastAPI-Backend_Architecture-009688?logo=fastapi&logoColor=white"/>
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-pgvector-4169E1?logo=postgresql&logoColor=white"/>
  <img alt="Microsoft Entra ID" src="https://img.shields.io/badge/Entra_ID-Enterprise_SSO-0078D4"/>
  <img alt="Azure target cloud" src="https://img.shields.io/badge/Azure-Cloud_Architecture-0078D4"/>
  <img alt="Power BI reporting" src="https://img.shields.io/badge/Power_BI-Analytics-F2C811"/>
  <img alt="Adaption Labs" src="https://img.shields.io/badge/Adaption_Labs-AI_Improvement-6366F1"/>
  <img alt="Frontend first development scope" src="https://img.shields.io/badge/Scope-Frontend_First-lightgrey"/>
</p>

<p align="center">
  An enterprise SaaS platform designed to transform scattered organisational information<br/>
  into <b>searchable memory, connected evidence and actionable historical insight.</b>
</p>

> **Don't just store company knowledge. Discover which forgotten experience matters now, explain why it matters, show the evidence and help prevent repeated mistakes.**

> **Development scope:** This README describes the product specification and target architecture. The initial deliverable is a complete frontend experience with synthetic demo data and typed integration boundaries. Actual implementation, security enforcement, live AI, cloud resources, integrations and benchmark results have not been verified against a source-code repository. Technologies in the badges describe the intended stack, not verified installations.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [How It Works — End-to-End Overview](#how-it-works--end-to-end-overview)
3. [Key Features](#key-features)
4. [System Architecture](#system-architecture)
5. [Authentication and Access Control](#authentication-and-access-control)
6. [Organisational Knowledge and Ingestion Pipeline](#organisational-knowledge-and-ingestion-pipeline)
7. [Knowledge Map and 3D Semantic Graph](#knowledge-map-and-3d-semantic-graph)
8. [AI Organisational Assistant](#ai-organisational-assistant)
9. [Organisational Foresight Engine](#organisational-foresight-engine)
10. [Decision DNA](#decision-dna)
11. [Knowledge Decay and Conflict Detection](#knowledge-decay-and-conflict-detection)
12. [Organisational Memory Replay](#organisational-memory-replay)
13. [Alert Centre](#alert-centre)
14. [GitHub Live Monitoring](#github-live-monitoring)
15. [Feedback and AI Improvement](#feedback-and-ai-improvement)
16. [Dashboard Features](#dashboard-features)
17. [Analytics and Power BI Integration](#analytics-and-power-bi-integration)
18. [Design System and Frontend Quality](#design-system-and-frontend-quality)
19. [Database Schema](#database-schema)
20. [Technology Stack](#technology-stack)
21. [Project Structure](#project-structure)
22. [Quick Start](#quick-start)
23. [Installation](#installation)
24. [Environment Configuration](#environment-configuration)
25. [Running the System](#running-the-system)
26. [API Reference](#api-reference)
27. [Evaluation and Quality Targets](#evaluation-and-quality-targets)
28. [Cloud Deployment Architecture](#cloud-deployment-architecture)
29. [Security and Ethical Considerations](#security-and-ethical-considerations)
30. [Development Roadmap](#development-roadmap)
31. [Future Work](#future-work)
32. [License](#license)

---

## Problem Statement

Organisations generate valuable knowledge across meetings, reports, technical discussions, project documentation, incident reviews and external systems. As projects grow and employees change roles, that knowledge becomes fragmented, difficult to find and detached from its original context.

- **Repeated mistakes** — Teams may investigate incidents that another team has already solved.
- **Knowledge fragmentation** — Information is dispersed across documents, projects and integrations.
- **Lost decision rationale** — Teams remember what was selected, but not why or which alternatives were rejected.
- **Knowledge decay** — Old documents and conflicting updates can remain visible without a clear indication of validity.
- **Reactive retrieval** — Conventional search requires users to know what to look for; relevant historical experience may remain undiscovered.
- **Confidentiality** — Organisational AI must not expose information across unauthorised projects, roles or tenants.

**Project Echo** is designed to address these problems through evidence-backed organisational memory. Its defining feature, the **Organisational Foresight Engine**, proactively identifies historical experience relevant to current activity rather than waiting for users to search manually.

---

## How It Works — End-to-End Overview

The intended journey of organisational knowledge through Echo is:

**1. Authenticate** — A user signs in through Microsoft Entra ID. The backend validates identity and resolves organisation membership, role and resource grants.

**2. Capture** — Documents, reports and meeting transcripts are uploaded individually or in bulk. GitHub activity can enter through authenticated integration events.

**3. Process** — Background workers extract text, metadata, dates and structured knowledge, including incidents, decisions, root causes, solutions and lessons.

**4. Organise** — Echo recommends projects, folders and meaningful relationships. Uncertain classifications require human confirmation. Original files and document versions remain preserved.

**5. Index** — Published knowledge is stored in PostgreSQL and made retrievable through a search index. pgvector is the initial vector-search layer.

**6. Retrieve** — Users ask natural-language questions, browse the knowledge hierarchy or explore semantic relationships. Retrieval is filtered by organisation and resource permissions before any LLM call.

**7. Reason** — The AI assistant generates an answer grounded in permitted evidence. Each factual claim requires a source; insufficient evidence results in a qualified answer or abstention.

**8. Discover** — New project activity triggers historical retrieval and contextual comparison. The Foresight Engine evaluates evidence, relevance, confidence and severity before issuing a potential recommendation.

**9. Act** — Authorised users review alerts, inspect original evidence, acknowledge or dismiss recommendations and record outcomes.

**10. Improve** — Feedback supports evaluation and approved periodic model improvement. New documents become searchable through ingestion and indexing, not by waiting for retraining.

---

## Key Features

| Feature | Description |
|---|---|
| Enterprise authentication | Microsoft Entra ID corporate SSO architecture; verified identity, memberships and roles |
| Multi-tenant security | Organisation isolation plus role-, project-, document- and resource-level access control |
| Three role-based dashboards | Employee, Project Manager and Executive views powered by shared entities |
| Document ingestion | PDF, DOCX, TXT, Markdown, reports and meeting transcripts; bulk upload, retries and status tracking |
| Knowledge extraction | Text, metadata, entities, decisions, incidents, root causes, solutions and lessons |
| Versioned organisational memory | Original documents, versions, source references and historical validity |
| Hierarchical knowledge map | Organisation → Project → Folder → Document → Sections |
| Interactive semantic graph | Three.js, React Three Fiber and Drei; meaningful relationships in 3D with a 2D alternative |
| AI organisational assistant | Natural-language Q&A with follow-up context, confidence, evidence and clickable citations |
| Organisational Foresight Engine | Historical retrieval, contextual comparison, evidence checks, risk recommendations and feedback |
| Decision DNA | Rationale, rejected alternatives, expected and actual outcomes, decision validity |
| Knowledge decay | Outdated, conflicting, superseded and unverified records flagged without silent deletion |
| Organisational Memory Replay | Chronological reconstruction of incidents, decisions and project history |
| Alert centre | Historical warnings, potential risks, conflicts and outdated knowledge; auditable actions |
| Live monitoring | GitHub issues, pull requests, commits and deployment events/webhooks |
| AI improvement | Curated, anonymised, approved feedback datasets for periodic improvement through Adaption Labs |
| Enterprise analytics | Project health, incident trends, knowledge gaps and decision effectiveness; Power BI integration-ready |

---

## System Architecture

### High-level architecture

```mermaid
flowchart TD
    U[Authorised User] --> UI[React + TypeScript Frontend]
    UI <-->|Sign-in and token acquisition| ID[Microsoft Entra ID]
    UI -->|Authenticated API requests| API[FastAPI Modular Monolith]
    API --> AUTH[Permission Service]
    AUTH --> MOD[Application Modules]
    MOD --> DB[(PostgreSQL + pgvector)]
    MOD --> FILES[Private Azure Blob Storage]
    MOD --> LLM[LLM Provider - to be selected]
    MOD -. Optional enterprise search .-> SEARCH[Azure AI Search]
    GH[GitHub Webhooks] --> API
    API --> BUS[Azure Service Bus]
    BUS --> W[Background Workers]
    W --> DB
    W --> FILES
    W --> LLM
    W -. Optional indexing .-> SEARCH
    MOD --> BI[Power BI Reporting Integration]
    MOD --> FEED[Approved Feedback and Evaluation]
    FEED -. Periodic improvement .-> ADAPT[Adaption Labs]
```

### Core system workflow — Organisational Foresight Engine

The following simplified workflow shows how new project activity becomes an evidence-based recommendation, from historical knowledge retrieval to authorised alerts, human feedback and recorded outcomes.

```mermaid
flowchart TD
    A[New Project Activity] --> B[Context Understanding]
    B --> C[Retrieve Historical Knowledge]
    C --> D[Compare Context and Root Causes]
    D --> E{Sufficient Evidence?}
    E -->|Yes| F[Generate Recommendation]
    E -->|No| G[Abstain or Request Review]
    F --> H[Authorised User Alert]
    H --> I[Human Feedback]
    I --> J[Record Outcomes]
```

### Component responsibilities

| Component | Responsibility |
|---|---|
| React application | Role-aware navigation, dashboards, graph, assistant, documents, decisions, incidents, alerts and analytics |
| Microsoft Entra ID | Corporate authentication and token issuance; not a replacement for application-level authorisation |
| FastAPI | Central API, business modules, request validation and permission enforcement |
| Permission service | Organisation membership, RBAC, resource grants, pre-retrieval filtering and citation revalidation |
| PostgreSQL + pgvector | Authoritative structured records, relational graph edges and initial vector search |
| Azure Blob Storage | Private original files and versioned document objects |
| Azure Service Bus | Asynchronous ingestion and event processing jobs |
| Background workers | Extraction, classification, indexing, event comparison and alert preparation |
| LLM integration | Evidence-grounded extraction, question answering and contextual comparison |
| Power BI | Management reporting and analytics, separate from the transactional and AI engines |
| Adaption Labs | Approved periodic AI improvement, gated by evaluation and human approval |

The target deployment uses **Azure Container Apps** for the API and workers, **Azure Key Vault** and managed identities for secrets, and **Application Insights** for logs, metrics and tracing.

**Architecture decision:** Start with a modular monolith and asynchronous workers, not multiple microservices. Use relational relationship tables initially. Azure AI Search and Neo4j are conditional future extensions; Kubernetes and Kafka are not required for the initial version.

---

## Authentication and Access Control

### Identity and authorisation

The target system uses Microsoft Entra ID for corporate email/SSO sign-in. Authentication establishes identity; authorisation determines which resources that identity can access. An email address alone does not grant permissions.

| Role | Intended access |
|---|---|
| Employee | Authorised client and project information, assigned work, personal alerts |
| Project Manager | Permitted project records, incidents, timelines, risks and decisions |
| HR | Authorised HR and confidential resources, subject to explicit policy |
| Executive/Admin | Broader policy-defined organisational access and administrative actions |

There are three dashboard experiences. HR is an authorisation role, not a separately specified fourth dashboard.

### Permission enforcement pipeline

```mermaid
flowchart TD
    A[Authenticated Request] --> B[Validate Identity and Organisation]
    B --> C[Resolve Role and Resource Grants]
    C --> D{Authorised?}
    D -->|No| E[Deny Request]
    D -->|Yes| F[Filter Search and Data Access]
    F --> G[Process Permitted Records Only]
    G --> H[Revalidate Returned Sources and Resources]
    H --> I[Return Authorised Result]
```

Permissions must be enforced on search, retrieval, answers, citations, alerts, file previews and downloads. Every organisation-owned record requires tenant isolation. Database constraints and backend permission checks are mandatory; PostgreSQL row-level security can provide an additional defence layer.

**Frontend boundary:** Any role switcher in the demo is labelled **DEMO ONLY**. Hiding controls or filtering mock data is not real access control. Backend checks must remain authoritative when connected.

---

## Organisational Knowledge and Ingestion Pipeline

### Supported input formats

| Input | Intended handling |
|---|---|
| PDF | Extract readable document text, page references and metadata |
| DOCX | Preserve section structure and document references |
| TXT / Markdown | Extract text and headings or section references where available |
| Reports | Capture project context, updates, decisions and outcomes |
| Meeting transcripts | Identify dates, people, decisions, rationale and action items |
| Bulk uploads | Track individual jobs and retry failed documents |

Specific extraction libraries, OCR engines and file-size limits are not selected in the supplied specification. Scanned PDFs require an appropriate extraction/OCR strategy if supported later.

### Processing stages

```mermaid
flowchart TD
    A[Upload authorised document] --> B[Store private original and version]
    B --> C[Create ingestion job]
    C --> D[Azure Service Bus]
    D --> E[Background extraction worker]
    E --> F[Extract text and metadata]
    F --> G[Extract entities facts and evidence]
    G --> H[Check duplicates conflicts and validity]
    H --> I[Recommend project folder and relations]
    I --> J{Human confirmation needed?}
    J -->|Yes| K[Approval Pending]
    K --> L[Publish approved knowledge]
    J -->|No| L
    L --> M[Store records and index authorised content]
```

### Ingestion status lifecycle

```text
Uploaded → Processing → Approval Pending → Published
                │
                └── Failed → Retry → Processing
```

Approval is required when classification is uncertain; the application may publish directly when policy permits. Each version retains its original file, extracted sections and source references. Duplicate detection must not destroy prior versions or historical evidence.

### Knowledge extraction model

| Extracted information | Purpose |
|---|---|
| Text and sections | Searchable content with page or section anchors |
| Metadata and dates | Provenance and chronological ordering |
| Projects, people and technologies | Contextual entity linking |
| Decisions and rationale | Decision DNA |
| Incidents and root causes | Historical incident comparison |
| Solutions and lessons | Reusable evidence for discovery |
| Conflicts and supersession | Validity tracking and knowledge decay |

---

## Knowledge Map and 3D Semantic Graph

Echo separates document organisation from semantic relationships. The two structures share underlying entity identifiers but serve different purposes.

### Hierarchical knowledge map

```text
Organisation
├── Project
│   ├── Folder
│   │   ├── Document
│   │   │   ├── Section 1
│   │   │   └── Section 2
│   │   └── Document
│   └── Folder
└── Project
```

### Semantic graph

Nodes represent projects, documents, decisions, incidents, people, technologies and solutions. Edges represent meaningful, evidence-supported relationships.

```mermaid
flowchart LR
    RC[Root cause] -->|CAUSED| INC[Incident]
    INC -->|RESOLVED_BY| SOL[Solution]
    DEC[Decision] -->|DECIDED_IN| DOC[Document]
    DEC -->|AFFECTS| PROJ[Project]
    DEC -->|SUPPORTED_BY| E[Evidence]
    NEW[New decision] -->|SUPERSEDES| OLD[Prior decision]
    INC -->|RELATED_TO| HIST[Historical incident]
```

| Relationship | Meaning |
|---|---|
| `CAUSED` | A documented cause contributed to an incident |
| `RESOLVED_BY` | A solution addressed a recorded incident |
| `DECIDED_IN` | A decision was recorded in a document or meeting |
| `RELATED_TO` | Two entities have a meaningful contextual association |
| `SUPERSEDES` | A newer record replaces the current validity of an older one |
| `AFFECTS` | A decision, incident or event has an effect on an entity |
| `SUPPORTED_BY` | A fact or decision is supported by a source passage |

### Graph interaction design

- Rotate, zoom and pan using a real Three.js scene rendered with React Three Fiber and Drei.
- Hover to highlight related nodes and edges; click a node to open its details and evidence.
- Search and filter by project, entity type and date.
- Reset the camera and switch to a functional 2D representation.
- Lazy-load the 3D scene; provide accessible keyboard navigation, reduced-motion behaviour and loading/error states.

The graph must not use arbitrary connections or decorative particle effects. The initial graph data is synthetic and consistent with the rest of the demo; real connections must later be derived from authorised knowledge records.

---

## AI Organisational Assistant

### Retrieval-augmented generation (RAG)

RAG retrieves relevant information from a knowledge base and supplies it as context to an LLM. Echo uses this approach to ground answers in organisational evidence rather than relying solely on a model's general knowledge.

```mermaid
flowchart TD
    Q[User Question and Recent Conversation] --> A[Authenticate and Authorise]
    A --> R[Permission-filtered Retrieval]
    R --> S[Relevant Chunks and Evidence]
    S --> E{Sufficient Evidence?}
    E -->|No| N[Communicate Insufficient Evidence]
    E -->|Yes| L[LLM Generates Grounded Answer]
    L --> V[Revalidate Citation Permissions]
    V --> C[Answer Confidence and Clickable Citations]
```

### Answering behaviour

1. Resolve contextual follow-up questions using conversation history.
2. Retrieve only permitted organisational records.
3. Supply authorised evidence to the selected LLM.
4. Generate factual answers with document, page/section and supporting-passage citations.
5. Validate citation references and access again before returning the answer.
6. Expose the exact source via an authorised evidence panel or preview.
7. Communicate uncertainty and abstain when evidence is insufficient.

The prompt does not specify a particular LLM, embedding model, chunking algorithm or reranking model. These remain integration decisions, not implemented features. A confidence indicator is not a substitute for evidence or a calibrated probability unless independently evaluated.

---

## Organisational Foresight Engine

### Core innovation — Forgotten Knowledge Discovery

Unlike a conventional assistant that waits for a question, the Foresight Engine is intended to identify when previous organisational experience may matter to new project activity.

### Nine-stage discovery pipeline

| Stage | Operation |
|---|---|
| 1. Event detection | Capture new project activity or integration event |
| 2. Candidate retrieval | Find potentially related historical incidents, decisions and solutions |
| 3. Context comparison | Compare technologies, entities, circumstances, root causes and outcomes |
| 4. Evidence retrieval | Collect original supporting passages and historical references |
| 5. Assessment | Evaluate relevance, confidence and severity separately |
| 6. Recommendation | Form a potential risk warning or suggested investigation |
| 7. Notification | Notify the relevant authorised user after gating and deduplication |
| 8. Feedback | Record acceptance, dismissal and whether the warning was correct or incorrect |
| 9. Improvement | Evaluate eventual outcomes and refine future recommendations |

```mermaid
flowchart TD
    A[New Project Event] --> B[Permission-aware Historical Retrieval]
    B --> C[Compare Context and Causes]
    C --> D[Collect Evidence]
    D --> E[Assess Relevance Confidence Severity]
    E --> F{Evidence and Thresholds Met?}
    F -->|No| G[Suppress or Request Review]
    F -->|Yes| H{Duplicate Alert?}
    H -->|Yes| G
    H -->|No| I[Evidence-backed Recommendation]
    I --> J[Authorised Notification]
    J --> K[User Feedback and Outcome]
    K --> L[Evaluation and Approved Improvement]
```

### Relevance, confidence and severity

| Signal | Interpretation |
|---|---|
| Relevance | How closely the historical record relates to the current situation |
| Confidence | How strongly available evidence supports the suggested connection |
| Severity | Potential impact if the risk is real |

The specification does not prescribe numerical weights, thresholds or a scoring formula. These must be calibrated using evaluated cases before production. Similarity alone is not proof of an identical root cause, and a severe potential risk is not necessarily a high-confidence match.

### Example scenario (synthetic)

A new project reports service timeouts. Historical records contain an incident with similar symptoms and a documented resolution. Echo compares the environments, technology, operating conditions and root causes. If the evidence supports a relevant connection, it suggests checking the earlier resolution and explains the similarity and differences.

The recommendation must be presented as an investigation lead, not a guaranteed diagnosis or prediction. An alert that lacks sufficient evidence should be suppressed or routed for review.

---

## Decision DNA

Decision DNA preserves the reasoning behind organisational decisions, rather than retaining only the final selection.

| Field | Purpose |
|---|---|
| Decision and date | What was decided and when |
| Project and decision-maker | Ownership and context |
| Rationale | Why the decision was made |
| Evidence | Original documents and supporting passages |
| Alternatives rejected | Other considered options and reasons for rejection |
| Expected outcome | Intended result at decision time |
| Actual outcome | Observed result when available |
| Current validity | Whether the decision is current, under review or superseded |

The decision details interface should expose related incidents, source passages and historical versions. Actual outcomes are not inferred automatically when the evidence is missing.

---

## Knowledge Decay and Conflict Detection

Organisational information can become unreliable as policies, deadlines, technologies and project conditions change.

| Validity condition | Intended treatment |
|---|---|
| Outdated | Flag for review based on age or relevant change |
| Conflicting | Present competing statements and their sources |
| Superseded | Link the older record to its replacement |
| Unverified | Make the absence of confirmation visible |
| Potentially invalid | Request review rather than treating uncertainty as proven error |

The system preserves the original knowledge, evidence, validity history and version information. It must not silently delete or overwrite a historical record. Validity updates should be reviewable and auditable.

---

## Organisational Memory Replay

Memory Replay reconstructs the history of a project or incident using dated evidence.

```text
Project activity → Incident → Investigation → Decision → Solution → Outcome
      │              │             │             │          │         │
   Documents      Reports        Events       Rationale  Evidence  Review
```

The timeline connects documents, events, decisions, solutions and outcomes. Missing or uncertain dates are labelled rather than fabricated. Users can navigate the timeline to inspect the evidence behind individual events.

---

## Alert Centre

### Alert types

| Type | Trigger or purpose |
|---|---|
| Historical knowledge warning | Relevant previous experience may help current work |
| Potential project risk | Evidence suggests a risk worth investigating |
| Document conflict | Two knowledge records appear inconsistent |
| Outdated knowledge | A record may no longer reflect current conditions |
| Unresolved incident | An incident remains open or requires follow-up |

Every alert displays its affected project, severity, confidence, explanation, original evidence and recommended action. Alert delivery is limited to authorised recipients.

### Alert actions

| Action | Behaviour |
|---|---|
| Read | Record that the notification has been viewed |
| Acknowledge | Confirm receipt without implying the recommendation is correct |
| Assign | Transfer follow-up to an authorised responsible user |
| Dismiss | Record why the alert is not useful or relevant |
| Resolve | Record completion and outcome |
| Escalate | Route for further investigation or higher-level review |

Keep an audit trail of actions. Deduplicate repeated warnings and evaluate confidence thresholds to minimise alert fatigue.

---

## GitHub Live Monitoring

The first external integration is GitHub. It is intended to capture issues, pull requests, commits and deployment events, then assess their relevance to existing organisational knowledge.

```mermaid
flowchart LR
    GH[GitHub Event] --> WH[Webhook Endpoint]
    WH --> V[Validate and Deduplicate Event]
    V --> Q[Service Bus]
    Q --> W[Event Worker]
    W --> F[Foresight Engine]
    F --> A[Authorised Alert if Supported]
```

Production integration requires validated webhook signatures, organisation-to-repository mapping, scoped permissions, event deduplication and appropriate retry handling. The UI may simulate incoming events, but mock events are not a live GitHub connection. Jira is a later integration candidate.

---

## Feedback and AI Improvement

Echo distinguishes between **live knowledge retrieval** and **periodic model improvement**.

| Mechanism | Purpose |
|---|---|
| Live ingestion and RAG | Make new published knowledge searchable without model retraining |
| Discovery feedback | Capture useful/not useful, accepted/dismissed and correct/incorrect outcomes |
| Curated datasets | Select, redact, anonymise and approve eligible feedback for evaluation or training |
| Adaption Labs | Planned integration for approved periodic improvement |
| Model evaluation and release | Compare candidate versions, require human approval and retain rollback capability |

```mermaid
flowchart LR
    A[Approved Feedback] --> B[Redact and Anonymise]
    B --> C[Curated Versioned Dataset]
    C --> D[Adaption Labs]
    D --> E[Evaluation]
    E --> F{Human Approval?}
    F -->|Yes| G[Model Release]
    F -->|No| H[Retain Current Version]
```

Confidential company data must never be sent to external training services without explicit approval. The improvement workflow is integration-ready; no automatic training, model improvement or deployed model version is claimed.

---

## Dashboard Features

### Employee — My Workspace

Route: `/employee/dashboard`

Assigned projects, recent documents, knowledge updates, personal alerts, recent decisions, AI assistant and a compact personal knowledge graph. All content is restricted to authorised resources.

### Project Manager — Project Overview

Route: `/manager/dashboard`

Project health, open incidents, risks, decisions awaiting review, historical incident matches, project timelines and a project relationship graph. The manager can review relevant evidence and alert actions within their assigned scope.

### Executive — Organisational Intelligence

Route: `/executive/dashboard`

Organisation-wide project health, cross-project recurring incidents, department comparisons, decision outcomes, risk trends, knowledge gaps and the organisational graph, subject to policy-defined access.

### Shared application shell

- Collapsible role-aware sidebar: Overview, Knowledge, AI Assistant, Projects, Documents, Decisions, Incidents, Alerts, Analytics and Settings.
- Topbar: organisation selector, breadcrumbs, global search, notifications, help and profile.
- Functional search, filters, sorting, pagination, tabs, modals, drawers, date filters, project selection and alert actions.
- Consistent synthetic entities across dashboards, records and graph views.

### Frontend routes

| Route | Page |
|---|---|
| `/employee/dashboard` | My Workspace |
| `/manager/dashboard` | Project Overview |
| `/executive/dashboard` | Organisational Intelligence |
| `/knowledge-graph` | Interactive 3D/2D graph and hierarchy |
| `/assistant` | Conversational assistant and evidence panels |
| `/documents` | Document management and ingestion status |
| `/decisions` | Decision DNA and validity history |
| `/incidents` | Incidents, historical matches and replay |
| `/alerts` | Notifications and alert actions |
| `/analytics` | Project and organisational reporting |
| `/projects` | Project records and selection |
| `/settings` | User and integration configuration |

---

## Analytics and Power BI Integration

Power BI is the intended management reporting layer. It is not the application's database, AI engine or permission service.

| Analytics area | Intended insight |
|---|---|
| Project health | Project-level status and risk indicators |
| Incident trends | Incidents over time and recurring problems |
| Decision effectiveness | Expected outcomes compared with observed outcomes |
| Knowledge coverage | Projects or topics with insufficient documented knowledge |
| Department comparisons | Relevant organisational performance and knowledge indicators |
| Alert outcomes | Accepted, dismissed, resolved and evaluated recommendations |

The frontend uses Recharts for native operational charts and provides an integration-ready Power BI area. Any future Power BI reports must also respect tenant and resource authorisation. No live dashboard connection or measured KPI values are asserted.

---

## Design System and Frontend Quality

The visual direction is a premium enterprise SaaS interface inspired by the restraint of Linear, Stripe, Notion and Vercel, while retaining an original design.

| Design token | Value |
|---|---|
| White / cards | `#FFFFFF` |
| Background | `#F8FAFC` |
| Primary text | `#111827` |
| Secondary text | `#64748B` |
| Borders | `#E5E7EB` |
| Primary accent | `#2563EB` |
| Secondary accent | `#6366F1` |
| Success | `#16A34A` |
| Warning | `#D97706` |
| Critical | `#DC2626` |
| Typography | Inter |

The target visual balance is **85% clean 2D enterprise UI and 15% meaningful 3D visualisation**. Use compact KPI cards, structured tables, readable charts, restrained shadows and consistent spacing. Avoid neon, excessive gradients, gaming-style dashboards and ornamental 3D effects.

All routes should be responsive, accessible and keyboard-friendly. Provide reduced-motion, loading, empty and error states. Demo controls should work against mock services; integration-dependent functions must be explicitly labelled, not silently simulated as live capabilities.

---

## Database Schema

PostgreSQL is the intended source of truth. pgvector provides the initial embedding storage and vector-search capability. The following is a **proposed logical schema** for the typed models; exact column names, migrations and constraints must be aligned with the implementation.

### Identity and tenancy

| Entity | Suggested key data |
|---|---|
| `organizations` | Organisation ID, name, settings |
| `users` | User ID, verified identity-provider subject, profile |
| `memberships` | Organisation ID, user ID, membership status |
| `roles` / `permissions` | Role definitions and permitted operations |
| `resource_grants` | Organisation, principal, resource and access policy |
| `audit_logs` | Organisation, actor, action, target, timestamp and outcome |

### Knowledge and document records

| Entity | Suggested key data |
|---|---|
| `projects` | Organisation, project ID, name, status |
| `folders` | Project, parent folder, name |
| `documents` | Folder, title, ownership, current version reference |
| `document_versions` | Document, version, original private storage reference, metadata |
| `chunks` | Version, text, page/section reference, embedding |
| `ingestion_jobs` | Document version, status, attempts and failure reason |
| `knowledge_entities` | Entity type, name, project and metadata |
| `knowledge_relations` | Source entity, target entity, relationship type and provenance |
| `facts` / `evidence` | Structured statement, source version, passage and section/page |

### Decisions, incidents and foresight

| Entity | Suggested key data |
|---|---|
| `decisions` | Project, decision-maker, date, rationale, validity |
| `decision_alternatives` | Decision, alternative and rejection reason |
| `decision_outcomes` | Decision, expected and actual outcome, evidence |
| `incidents` | Project, symptoms, dates and status |
| `root_causes` / `solutions` | Incident reference, cause or resolution and evidence |
| `historical_matches` | Current event, historical record, relevance, confidence, severity |
| `knowledge_events` | Project, event type, time and provenance |
| `validity_records` | Knowledge reference, status, reason and historical version |
| `recommendation_outcomes` | Recommendation, outcome and review evidence |

### Alerts, conversations and integrations

| Entity | Suggested key data |
|---|---|
| `alerts` | Affected project, type, severity, confidence and status |
| `alert_evidence` | Alert and supporting evidence references |
| `alert_actions` | Alert, actor, action, timestamp and reason |
| `discovery_feedback` | Discovery, user response and eventual correctness |
| `conversations` / `messages` | Owner, permitted scope, message and timestamp |
| `answers` / `answer_sources` | Answer, confidence and cited evidence references |
| `integrations` | Organisation, provider, configuration reference and status |
| `integration_events` / `webhook_records` | Provider event ID, processing status and deduplication key |
| `ai_datasets` | Approved dataset version, provenance and redaction metadata |
| `model_versions` | Model reference, version and approval status |
| `evaluation_results` | Evaluation case, version, metric and result |
| `adaption_runs` | Dataset, run reference, model candidate and review status |

### Core relationships

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ MEMBERSHIPS : contains
    USERS ||--o{ MEMBERSHIPS : joins
    ORGANIZATIONS ||--o{ PROJECTS : owns
    PROJECTS ||--o{ FOLDERS : contains
    FOLDERS ||--o{ DOCUMENTS : contains
    DOCUMENTS ||--o{ DOCUMENT_VERSIONS : versions
    DOCUMENT_VERSIONS ||--o{ CHUNKS : contains
    DOCUMENT_VERSIONS ||--o{ EVIDENCE : supports
    PROJECTS ||--o{ DECISIONS : records
    DECISIONS ||--o{ DECISION_ALTERNATIVES : considers
    DECISIONS ||--o{ DECISION_OUTCOMES : tracks
    PROJECTS ||--o{ INCIDENTS : experiences
    INCIDENTS ||--o{ SOLUTIONS : addressed_by
    PROJECTS ||--o{ ALERTS : receives
    ALERTS ||--o{ ALERT_ACTIONS : records
    KNOWLEDGE_ENTITIES ||--o{ KNOWLEDGE_RELATIONS : connects_from
    KNOWLEDGE_ENTITIES ||--o{ KNOWLEDGE_RELATIONS : connects_to
    CONVERSATIONS ||--o{ MESSAGES : contains
    ANSWERS ||--o{ ANSWER_SOURCES : cites
```

Every organisation-owned record must carry an organisation scope. Use tenant-aware foreign keys or equivalent constraints to prevent cross-organisation references. Keep private document objects in Blob Storage and secrets in Key Vault, not plaintext database fields.

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React + TypeScript | Typed, reusable application components |
| Build tooling | Vite | Frontend development and production build |
| Styling | Tailwind CSS + shadcn/ui | Consistent enterprise UI and component primitives |
| Icons | Lucide React | Functional, consistent iconography |
| 3D visualisation | Three.js + React Three Fiber + Drei | Interactive semantic knowledge graph |
| Charts | Recharts | Native dashboard and analytics charts |
| Animation | Framer Motion | Restrained transitions with reduced-motion support |
| Navigation | React Router | Shared application shell and role-aware routes |
| Service layer | Typed API client, reusable hooks | Replace mock services with FastAPI without redesign |
| Backend (target) | Python + FastAPI | Modular application API and business logic |
| Identity (target) | Microsoft Entra ID | Corporate SSO and identity tokens |
| Authorisation (target) | RBAC and resource-level permission service | Tenant and resource enforcement |
| Database (target) | PostgreSQL | Authoritative knowledge and application records |
| Retrieval (target) | pgvector | Initial semantic retrieval |
| Enterprise search (conditional) | Azure AI Search | Hybrid search at justified scale |
| Document storage (target) | Azure Blob Storage | Private original documents and versions |
| Messaging (target) | Azure Service Bus | Asynchronous ingestion and event processing |
| Compute (target) | Azure Container Apps | API and background workers |
| Secrets (target) | Azure Key Vault + managed identities | Secure credentials and cloud service access |
| Observability (target) | Application Insights | Logs, metrics and tracing |
| CI/CD and infrastructure (target) | GitHub Actions + Bicep or Terraform | Build, test, deployment and repeatable provisioning |
| External integration (target) | GitHub webhooks | Live project activity and event monitoring |
| Reporting (target) | Power BI | Management analytics |
| AI improvement (target) | Adaption Labs | Approved periodic model improvement |

The LLM provider, embedding model and extraction libraries remain to be selected. Neo4j is optional only if relational graph storage no longer meets demonstrated requirements. The initial architecture does not require Kubernetes, Kafka or a multi-agent system.

---

## Project Structure

The following is a **recommended repository layout**, not an inventory of existing files. The folder and module names can be adapted to the generated application.

```text
project-echo/
│
├── frontend/
│   ├── public/                     # Public assets
│   ├── src/
│   │   ├── app/                    # App shell, router and providers
│   │   ├── components/
│   │   │   ├── ui/                 # Shared shadcn/ui components
│   │   │   ├── layout/             # Sidebar, topbar, breadcrumbs
│   │   │   ├── charts/             # Recharts visualisations
│   │   │   └── evidence/           # Citation and source-detail panels
│   │   ├── features/
│   │   │   ├── dashboards/         # Employee, manager, executive
│   │   │   ├── knowledge-graph/    # 3D graph, 2D view and hierarchy
│   │   │   ├── assistant/          # Chat and grounded answers
│   │   │   ├── documents/          # Uploads, ingestion and versions
│   │   │   ├── decisions/          # Decision DNA
│   │   │   ├── incidents/          # Incident records and memory replay
│   │   │   ├── discovery/          # Historical matches and feedback
│   │   │   ├── alerts/             # Alert centre and action history
│   │   │   ├── analytics/          # Charts and Power BI boundary
│   │   │   ├── projects/           # Project records and selection
│   │   │   └── settings/           # Role-aware settings and integrations
│   │   ├── services/
│   │   │   ├── api/                # Central typed API client
│   │   │   └── mock/               # Synthetic demo service implementations
│   │   ├── data/                   # Shared synthetic demo entities
│   │   ├── hooks/                  # Reusable data and interaction hooks
│   │   ├── types/                  # Typed models and API contracts
│   │   └── styles/                 # Design tokens and global styles
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                        # Planned FastAPI modular monolith
│   ├── app/
│   │   ├── main.py                 # API entry point
│   │   ├── core/                   # Configuration, identity, permissions
│   │   ├── modules/                # Knowledge, assistant, foresight and other domains
│   │   ├── models/                 # Persistent data models
│   │   ├── schemas/                # Request and response contracts
│   │   ├── integrations/           # GitHub, reporting and improvement adapters
│   │   └── workers/                # Ingestion and event jobs
│   ├── migrations/
│   ├── tests/
│   └── requirements.txt
│
├── infra/                          # Planned Bicep or Terraform definitions
├── .github/workflows/              # Planned CI/CD pipelines
├── docs/                           # Architecture, API and deployment documentation
├── eval/                           # Planned evaluation cases and results
├── assets/                         # Optional screenshots and architecture illustrations
├── .gitignore
└── README.md
```

---

## Quick Start

> These commands illustrate the intended Vite frontend setup once its source files and `package.json` exist. They are not verified against a checked-out implementation. Use the actual repository URL and package location.

```bash
# 1. Clone your repository (replace the placeholder URL)
git clone https://github.com/YOUR-OWNER/YOUR-REPOSITORY.git
cd YOUR-REPOSITORY/frontend

# 2. Install frontend dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the local URL printed by Vite (commonly `http://localhost:5173`). The initial frontend is intended to use clearly labelled mock services and synthetic data, without requiring live AI or cloud credentials.

---

## Installation

### Frontend — initial development scope

**Prerequisites:** Git, a Node.js version supported by the project's Vite configuration, and the package manager specified by the repository. Exact versions have not been provided.

```bash
cd frontend
npm install
npm run dev

# Proposed production-build and preview commands
npm run build
npm run preview
```

Use `npm ci` for repeatable installation when a compatible `package-lock.json` exists. Use the equivalent commands if the generated project uses another package manager.

### Backend — future integration

Once the FastAPI backend, dependency file and API entry point have been created:

```bash
cd backend
python -m venv .venv

# Windows PowerShell
.venv\Scripts\Activate.ps1

# macOS / Linux (instead of the Windows command)
# source .venv/bin/activate

python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Provision PostgreSQL with pgvector and configure the required storage, identity and service integrations before enabling live functionality. Database migration commands depend on the migration tooling selected during implementation.

---

## Environment Configuration

The following variables are **proposed configuration names** for the integration-ready architecture. They must be aligned with the actual service client and backend settings.

### Frontend configuration example

```env
# frontend/.env.local — non-secret client configuration only
VITE_API_BASE_URL=http://localhost:8000
VITE_DEMO_MODE=true
VITE_ENTRA_CLIENT_ID=
VITE_ENTRA_TENANT_ID=
VITE_ENTRA_API_SCOPE=
```

Vite exposes `VITE_` variables to the browser bundle. Never put LLM API keys, database passwords, webhook signing secrets or service credentials into them. `VITE_DEMO_MODE` is a display/service-selection flag, not a security control.

### Backend configuration example

```env
# backend/.env — illustrative local development settings
APP_ENV=development
DATABASE_URL=
ENTRA_TENANT_ID=
ENTRA_API_CLIENT_ID=
ENTRA_API_AUDIENCE=
AZURE_STORAGE_ACCOUNT_URL=
AZURE_BLOB_CONTAINER=
AZURE_SERVICE_BUS_NAMESPACE=
AZURE_SERVICE_BUS_QUEUE=
AZURE_KEY_VAULT_URL=
APPLICATIONINSIGHTS_CONNECTION_STRING=
GITHUB_WEBHOOK_SECRET=
LLM_PROVIDER=
LLM_MODEL=
```

Use local development credentials only where necessary. In Azure, prefer managed identities and Key Vault-backed configuration. Do not commit `.env` files, real tokens, private documents or sensitive tenant data. Commit only sanitised configuration examples.

---

## Running the System

| Service | Suggested local address | Scope |
|---|---|---|
| React frontend | `http://localhost:5173` | Initial frontend deliverable |
| FastAPI | `http://localhost:8000` | Future backend integration |
| FastAPI Swagger UI | `http://localhost:8000/docs` | Once API and documentation are enabled |
| FastAPI ReDoc | `http://localhost:8000/redoc` | Once API and documentation are enabled |

### Demo workflow

1. Open the application using synthetic data and the explicitly labelled demo role switcher.
2. Explore employee, manager and executive dashboards using the same project entities.
3. Open documents, decisions and incidents; inspect a source passage and project timeline.
4. Explore the 3D graph, filter related records and switch to 2D.
5. Ask a sample question and inspect its synthetic citation and evidence panel.
6. Review a simulated historical match, acknowledge or dismiss its alert, and record feedback.
7. View analytics and the integration-ready Power BI area.

This workflow is a demonstration specification, not evidence that the application has already passed an end-to-end test.

---

## API Reference

The following endpoints are the **planned integration contracts** from the product specification. HTTP methods below are suggested REST conventions; final request/response schemas and operation semantics must be implemented and tested in FastAPI. All protected endpoints require tenant-aware authorisation.

### Authentication, organisations and permissions

| Method (proposed) | Endpoint | Description |
|---|---|---|
| GET | `/auth/me` | Return validated user identity and authorised context |
| GET/POST | `/auth/callback` | Complete the selected Entra authentication flow, if required by the design |
| GET | `/organizations` | List organisations available to the current user |
| GET | `/organizations/{id}/members` | List authorised organisation memberships |
| GET | `/roles` | List permitted role definitions |
| POST | `/permissions/check` | Check access to a requested operation/resource |

### Projects, documents and knowledge

| Method (proposed) | Endpoint | Description |
|---|---|---|
| GET/POST | `/projects` | List or create authorised projects |
| POST | `/documents/upload` | Upload a document and start ingestion |
| GET | `/documents/{id}` | Retrieve authorised document metadata/details |
| GET | `/ingestion/jobs/{id}` | Retrieve job status |
| GET | `/knowledge/entities` | Retrieve authorised graph entities |
| GET | `/knowledge/relations` | Retrieve authorised graph relationships |
| POST | `/search` | Run permission-filtered organisational search |

### Assistant, decisions and incidents

| Method (proposed) | Endpoint | Description |
|---|---|---|
| GET/POST | `/chat/conversations` | List or create conversations |
| GET/POST | `/chat/{id}/messages` | Read conversation messages or submit a question |
| GET/POST | `/decisions` | Access or create decision records |
| GET/POST | `/incidents` | Access or create incident records |

### Discovery, alerts and feedback

| Method (proposed) | Endpoint | Description |
|---|---|---|
| POST | `/discovery/scan` | Initiate an authorised historical-knowledge scan |
| GET | `/discovery/matches` | Retrieve permitted historical matches |
| GET | `/alerts` | List alerts within the user's scope |
| POST | `/alerts/{id}/actions` | Record an authorised alert action |
| POST | `/feedback` | Submit user feedback |
| GET/POST | `/evaluations` | Retrieve or record authorised evaluation results |

### Integrations, AI improvement and administration

| Method (proposed) | Endpoint | Description |
|---|---|---|
| GET/POST | `/integrations/github` | Inspect or configure a GitHub integration |
| POST | `/webhooks/github` | Receive and validate GitHub webhook events |
| GET/POST | `/ai-improvement/datasets` | Manage approved dataset versions |
| GET/POST | `/ai-improvement/runs` | Inspect or initiate approved improvement runs |
| GET | `/admin/audit-logs` | View authorised audit history |
| GET | `/admin/model-versions` | Inspect model versions and approval states |

Additional endpoints for file previews, downloads, version history and ingestion retries must be designed as the backend is implemented. Resource identifiers and client-supplied organisation identifiers must never bypass backend permission checks.

### Example: Assistant request (illustrative)

```http
POST /chat/conversation-demo-01/messages
Authorization: Bearer <access-token>
Content-Type: application/json
```

```json
{
  "message": "Have we encountered a similar service timeout before?",
  "projectId": "project-demo-02"
}
```

### Example response (synthetic contract illustration)

```json
{
  "answer": "A previous project recorded similar timeout symptoms. Review its incident report to determine whether the circumstances are comparable.",
  "evidenceStatus": "partial",
  "confidence": "moderate",
  "sources": [
    {
      "documentId": "document-demo-01",
      "documentVersionId": "version-demo-01",
      "title": "Example Incident Review",
      "section": "Root cause investigation",
      "page": 3,
      "passage": "The team documented repeated service timeouts during load testing."
    }
  ],
  "isDemo": true
}
```

The example values and passage are fictional. Actual citations must resolve to an existing permitted document version and supporting passage. The response shape is illustrative, not an existing API schema.

---

## Evaluation and Quality Targets

No measured model accuracy, retrieval benchmark, latency or security-test results were supplied. The following is a recommended evaluation plan for the target system.

| Evaluation area | Suggested measure |
|---|---|
| Retrieval | Recall@k and relevance ranking against labelled authorised evidence |
| Answer grounding | Factual claims supported by retrieved passages |
| Citation accuracy | Correct document, version, page/section and passage |
| Insufficient evidence | Appropriate abstention instead of fabricated answers |
| Historical discovery | Relevant matches, false positives and missed useful matches |
| Alert quality | Acceptance, dismissal, duplication and eventual correctness |
| Confidence | Agreement between confidence labels and evaluated outcomes |
| Security | Cross-tenant and resource-level access tests, including citations and downloads |
| Document ingestion | Correct extraction, version tracking, retries and failure visibility |
| Frontend quality | Working routes, controls, accessibility and loading/error states |
| Reliability | Retry, deduplication, backup/restore and rollback tests |

**Release gates:** no unauthorised data disclosure in tested access paths, no fabricated sources in tested answers, auditable alert actions and verified production safeguards. These are acceptance goals, not achieved results. Numerical thresholds should be agreed after establishing an evaluation dataset and baseline.

---

## Cloud Deployment Architecture

```mermaid
flowchart TD
    USER[User Browser] --> WEB[React Frontend]
    WEB <-->|Authentication| ENTRA[Microsoft Entra ID]
    WEB --> API[Azure Container Apps - FastAPI]
    API --> DB[(PostgreSQL + pgvector)]
    API --> BLOB[Private Blob Storage]
    API --> BUS[Azure Service Bus]
    BUS --> WORKER[Azure Container Apps - Worker]
    WORKER --> DB
    WORKER --> BLOB
    WORKER --> AI[Approved AI Provider]
    API -. Managed identity .-> KV[Azure Key Vault]
    WORKER -. Managed identity .-> KV
    API --> OBS[Application Insights]
    WORKER --> OBS
    CI[GitHub Actions + IaC] --> API
    CI --> WORKER
```

The cloud target requires separate development, staging and production environments, HTTPS, private storage, managed identities, rate limiting, retries, dead-letter handling, observability, backups, restore tests and rollback. GitHub Actions and Bicep or Terraform support reproducible infrastructure and releases. The frontend hosting option is not fixed in the supplied prompt.

Production readiness must be demonstrated through security and reliability testing. No Azure deployment, SSO connection or production URL has been verified.

---

## Security and Ethical Considerations

**Tenant isolation** — Every organisation-owned record is scoped to its organisation. Authorisation is enforced on the backend, not by trusting frontend role controls or email addresses.

**Confidentiality before AI** — Restricted documents and chunks are excluded before sending context to an LLM. Citations, previews, downloads and alerts are revalidated against the requesting user's permissions.

**Evidence and uncertainty** — The assistant must not invent facts, citations, root causes or outcomes. A historical similarity is a suggestion to investigate, not a guaranteed prediction.

**Human review** — Uncertain classification and knowledge validity require review. Feedback must distinguish accepting a recommendation from proving that it was correct.

**Preservation of history** — Versioned knowledge and superseded decisions remain available to authorised users rather than being silently erased.

**Responsible AI improvement** — Redact and anonymise approved datasets; never send confidential company information to external training services without explicit approval. Evaluate candidate models before human-approved release.

**Transparent demonstration** — Clearly identify synthetic data, mock authentication, mock AI and simulated integrations. Do not claim live functionality or production security without verification.

---

## Development Roadmap

| Phase | Deliverable | Intended scope |
|---|---|---|
| 1 | Design system, shell and three dashboards | Frontend-first |
| 2 | Knowledge graph and shared demo data | Interactive 3D/2D and consistent entities |
| 3 | Documents, decisions, incidents and knowledge management | Complete functional frontend interfaces |
| 4 | AI assistant and evidence/citation interface | Mock services with typed contracts |
| 5 | Foresight discovery and alert centre | Historical matches, actions and feedback |
| 6 | Analytics and settings | Recharts and integration-ready reporting |
| 7 | Backend integration layer and deployment preparation | Typed API service and clearly labelled integration boundaries |

Implementation status for these phases has not been verified. Build the frontend as one coherent application, then replace mock services with secured live services as the backend becomes available.

---

## Future Work

- Connect the real FastAPI backend, permission service, Entra ID and PostgreSQL storage.
- Enable live ingestion, evidence-based AI retrieval and GitHub event processing with tested security controls.
- Integrate Azure AI Search for enterprise hybrid search if scale and retrieval evaluation justify it.
- Consider Neo4j only if measured relationship-query needs justify a graph database.
- Extend external activity monitoring to Jira.
- Connect Power BI reporting and the approved Adaption Labs improvement workflow.
- Establish labelled evaluation datasets, calibrated alert thresholds, staging environments and production release gates.

---

## License

A repository licence was not specified in the product prompt. The project maintainers should select an appropriate licence and add a `LICENSE` file before claiming open-source or commercial usage rights.

---

<p align="center">
  <b>Project Echo</b><br/>
  Turning organisational memory into evidence-based foresight.
</p>
