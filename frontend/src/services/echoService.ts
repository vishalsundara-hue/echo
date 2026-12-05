import {
  DEMO_AI_DATASETS,
  DEMO_AUDIT_LOGS,
  DEMO_DECISIONS,
  DEMO_DOCUMENTS,
  DEMO_FORESIGHT_DISCOVERIES,
  DEMO_GITHUB_EVENTS,
  DEMO_GRAPH_EDGES,
  DEMO_GRAPH_NODES,
  DEMO_INCIDENTS,
  DEMO_ORGANISATIONS,
  DEMO_PROJECTS,
  DEMO_USERS,
} from '@/data/demoData';
import { canAccessResource, filterAuthorised, ROLE_MATRICES } from '@/lib/permissions';
import { API_ENV, apiClient } from '@/services/apiClient';
import type {
  AiDatasetRecord,
  AlertStatus,
  AuditLogEntry,
  ChatCitation,
  ChatMessage,
  DecisionRecord,
  EchoAlert,
  ForesightDiscovery,
  ForesightFeedback,
  GitHubActivityEvent,
  GraphEdge,
  GraphNode,
  IncidentRecord,
  KnowledgeDocument,
  Organisation,
  Project,
  RoleId,
  RolePermissionMatrix,
  UserProfile,
} from '@/types/echo';

export const API_ENDPOINTS = {
  authMe: '/auth/me',
  authCallback: '/auth/callback',
  organizations: '/organizations',
  organizationMembers: (id: string) => `/organizations/${id}/members`,
  roles: '/roles',
  permissionsCheck: '/permissions/check',
  projects: '/projects',
  documentsUpload: '/documents/upload',
  documentById: (id: string) => `/documents/${id}`,
  ingestionJobById: (id: string) => `/ingestion/jobs/${id}`,
  knowledgeEntities: '/knowledge/entities',
  knowledgeRelations: '/knowledge/relations',
  search: '/search',
  chatConversations: '/chat/conversations',
  chatMessages: (id: string) => `/chat/${id}/messages`,
  decisions: '/decisions',
  incidents: '/incidents',
  discoveryScan: '/discovery/scan',
  discoveryMatches: '/discovery/matches',
  alerts: '/alerts',
  alertActions: (id: string) => `/alerts/${id}/actions`,
  integrationsGithub: '/integrations/github',
  webhooksGithub: '/webhooks/github',
  feedback: '/feedback',
  evaluations: '/evaluations',
  aiImprovementDatasets: '/ai-improvement/datasets',
  aiImprovementRuns: '/ai-improvement/runs',
  adminAuditLogs: '/admin/audit-logs',
  adminModelVersions: '/admin/model-versions',
} as const;

export interface ScopedQueryResult<T> {
  items: T[];
  deniedCount: number;
  sourceMode: 'demo' | 'live';
}

export interface SearchResultItem {
  id: string;
  kind: 'project' | 'document' | 'decision' | 'incident' | 'alert';
  title: string;
  subtitle: string;
  route: string;
  projectId?: string;
}

export interface EchoServiceContract {
  getAuthMe(orgId: string, role: RoleId): Promise<UserProfile>;
  getOrganizations(): Promise<Organisation[]>;
  getOrganizationMembers(orgId: string): Promise<UserProfile[]>;
  getRoles(): Promise<RolePermissionMatrix[]>;
  checkPermission(
    user: UserProfile,
    orgId: string,
    resourceId: string,
    resourceType: 'document' | 'project' | 'alert',
  ): Promise<{ allowed: boolean; reason: string }>;
  getProjects(user: UserProfile, orgId: string): Promise<ScopedQueryResult<Project>>;
  getDocuments(
    user: UserProfile,
    orgId: string,
    docsStore: KnowledgeDocument[],
  ): Promise<ScopedQueryResult<KnowledgeDocument>>;
  getDecisions(
    user: UserProfile,
    orgId: string,
    decisionsStore: DecisionRecord[],
  ): Promise<ScopedQueryResult<DecisionRecord>>;
  getIncidents(
    user: UserProfile,
    orgId: string,
    incidentsStore: IncidentRecord[],
  ): Promise<ScopedQueryResult<IncidentRecord>>;
  getKnowledgeGraph(
    user: UserProfile,
    orgId: string,
  ): Promise<{ nodes: GraphNode[]; edges: GraphEdge[]; deniedNodeCount: number }>;
  getAlerts(
    user: UserProfile,
    orgId: string,
    alertsStore: EchoAlert[],
  ): Promise<ScopedQueryResult<EchoAlert>>;
  getDiscoveries(
    user: UserProfile,
    orgId: string,
    discoveriesStore: ForesightDiscovery[],
  ): Promise<ScopedQueryResult<ForesightDiscovery>>;
  getGitHubEvents(user: UserProfile, orgId: string): Promise<GitHubActivityEvent[]>;
  getAuditLogs(user: UserProfile, orgId: string): Promise<AuditLogEntry[]>;
  getAiDatasets(user: UserProfile, orgId: string): Promise<AiDatasetRecord[]>;
  globalSearch(
    user: UserProfile,
    orgId: string,
    query: string,
    docsStore: KnowledgeDocument[],
    decisionsStore: DecisionRecord[],
    incidentsStore: IncidentRecord[],
    alertsStore: EchoAlert[],
  ): Promise<SearchResultItem[]>;
  queryAssistant(params: {
    user: UserProfile;
    orgId: string;
    prompt: string;
    docsStore: KnowledgeDocument[];
    decisionsStore: DecisionRecord[];
    incidentsStore: IncidentRecord[];
    history: ChatMessage[];
  }): Promise<ChatMessage>;
}

/**
 * Integration-ready service implementation.
 * In `demo` mode, enforces strict multi-tenant & RBAC filtering in-memory so
 * every UI interaction mirrors backend security boundaries without pretending
 * mock data is a live cloud call.
 */
class EchoService implements EchoServiceContract {
  async getAuthMe(orgId: string, role: RoleId): Promise<UserProfile> {
    if (API_ENV.mode === 'live') {
      return apiClient.request<UserProfile>(API_ENDPOINTS.authMe);
    }
    const orgUsers = DEMO_USERS[orgId] ?? DEMO_USERS['org-apex'];
    return orgUsers[role];
  }

  async getOrganizations(): Promise<Organisation[]> {
    if (API_ENV.mode === 'live') {
      return apiClient.request<Organisation[]>(API_ENDPOINTS.organizations);
    }
    return DEMO_ORGANISATIONS;
  }

  async getOrganizationMembers(orgId: string): Promise<UserProfile[]> {
    if (API_ENV.mode === 'live') {
      return apiClient.request<UserProfile[]>(API_ENDPOINTS.organizationMembers(orgId));
    }
    const map = DEMO_USERS[orgId];
    return map ? Object.values(map) : [];
  }

  async getRoles(): Promise<RolePermissionMatrix[]> {
    if (API_ENV.mode === 'live') {
      return apiClient.request<RolePermissionMatrix[]>(API_ENDPOINTS.roles);
    }
    return Object.values(ROLE_MATRICES);
  }

  async checkPermission(
    user: UserProfile,
    orgId: string,
    resourceId: string,
    resourceType: 'document' | 'project' | 'alert',
  ): Promise<{ allowed: boolean; reason: string }> {
    if (API_ENV.mode === 'live') {
      return apiClient.request<{ allowed: boolean; reason: string }>(
        API_ENDPOINTS.permissionsCheck,
        { method: 'POST', body: { resourceId, resourceType } },
      );
    }
    const doc = DEMO_DOCUMENTS.find((d) => d.id === resourceId);
    if (doc) {
      const allowed = canAccessResource(user, orgId, doc);
      return {
        allowed,
        reason: allowed
          ? `Permitted under ${user.role} clearance for ${doc.confidentiality}.`
          : `Denied: ${user.role} cannot access ${doc.confidentiality} in ${orgId}.`,
      };
    }
    return { allowed: true, reason: 'Permitted in active tenant scope.' };
  }

  async getProjects(user: UserProfile, orgId: string): Promise<ScopedQueryResult<Project>> {
    if (API_ENV.mode === 'live') {
      return apiClient.request<ScopedQueryResult<Project>>(API_ENDPOINTS.projects);
    }
    const orgProjects = DEMO_PROJECTS.filter((p) => p.orgId === orgId);
    const { allowed, deniedCount } = filterAuthorised(
      user,
      orgId,
      orgProjects.map((p) => ({ ...p, projectId: p.id })),
    );
    return { items: allowed, deniedCount, sourceMode: 'demo' };
  }

  async getDocuments(
    user: UserProfile,
    orgId: string,
    docsStore: KnowledgeDocument[],
  ): Promise<ScopedQueryResult<KnowledgeDocument>> {
    const orgDocs = docsStore.filter((d) => d.orgId === orgId);
    const { allowed, deniedCount } = filterAuthorised(user, orgId, orgDocs);
    return { items: allowed, deniedCount, sourceMode: 'demo' };
  }

  async getDecisions(
    user: UserProfile,
    orgId: string,
    decisionsStore: DecisionRecord[],
  ): Promise<ScopedQueryResult<DecisionRecord>> {
    const orgDecs = decisionsStore.filter((d) => d.orgId === orgId);
    const { allowed, deniedCount } = filterAuthorised(user, orgId, orgDecs);
    return { items: allowed, deniedCount, sourceMode: 'demo' };
  }

  async getIncidents(
    user: UserProfile,
    orgId: string,
    incidentsStore: IncidentRecord[],
  ): Promise<ScopedQueryResult<IncidentRecord>> {
    const orgIncs = incidentsStore.filter((i) => i.orgId === orgId);
    const { allowed, deniedCount } = filterAuthorised(user, orgId, orgIncs);
    return { items: allowed, deniedCount, sourceMode: 'demo' };
  }

  async getKnowledgeGraph(
    user: UserProfile,
    orgId: string,
  ): Promise<{ nodes: GraphNode[]; edges: GraphEdge[]; deniedNodeCount: number }> {
    const orgNodes = DEMO_GRAPH_NODES.filter((n) => n.orgId === orgId);
    const { allowed: nodes, deniedCount: deniedNodeCount } = filterAuthorised(user, orgId, orgNodes);
    const allowedIds = new Set(nodes.map((n) => n.id));
    const edges = DEMO_GRAPH_EDGES.filter(
      (e) => e.orgId === orgId && allowedIds.has(e.source) && allowedIds.has(e.target),
    );
    return { nodes, edges, deniedNodeCount };
  }

  async getAlerts(
    user: UserProfile,
    orgId: string,
    alertsStore: EchoAlert[],
  ): Promise<ScopedQueryResult<EchoAlert>> {
    const orgAlerts = alertsStore.filter((a) => a.orgId === orgId);
    const { allowed, deniedCount } = filterAuthorised(
      user,
      orgId,
      orgAlerts.map((a) => ({ ...a, projectId: a.affectedProjectId })),
    );
    return { items: allowed, deniedCount, sourceMode: 'demo' };
  }

  async getDiscoveries(
    user: UserProfile,
    orgId: string,
    discoveriesStore: ForesightDiscovery[],
  ): Promise<ScopedQueryResult<ForesightDiscovery>> {
    const orgItems = discoveriesStore.filter((d) => d.orgId === orgId);
    const { allowed, deniedCount } = filterAuthorised(
      user,
      orgId,
      orgItems.map((d) => ({ ...d, projectId: d.affectedProjectId })),
    );
    return { items: allowed, deniedCount, sourceMode: 'demo' };
  }

  async getGitHubEvents(user: UserProfile, orgId: string): Promise<GitHubActivityEvent[]> {
    return DEMO_GITHUB_EVENTS.filter((e) => {
      if (e.orgId !== orgId) return false;
      if (ROLE_MATRICES[user.role].canViewAllProjects) return true;
      return user.assignedProjectIds.includes(e.projectId);
    });
  }

  async getAuditLogs(user: UserProfile, orgId: string): Promise<AuditLogEntry[]> {
    if (!ROLE_MATRICES[user.role].canViewAuditLogs) return [];
    return DEMO_AUDIT_LOGS.filter((l) => l.orgId === orgId);
  }

  async getAiDatasets(user: UserProfile, orgId: string): Promise<AiDatasetRecord[]> {
    if (!ROLE_MATRICES[user.role].canApproveAiDatasets && user.role !== 'manager') return [];
    return DEMO_AI_DATASETS.filter((d) => d.orgId === orgId);
  }

  async globalSearch(
    user: UserProfile,
    orgId: string,
    query: string,
    docsStore: KnowledgeDocument[],
    decisionsStore: DecisionRecord[],
    incidentsStore: IncidentRecord[],
    alertsStore: EchoAlert[],
  ): Promise<SearchResultItem[]> {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const results: SearchResultItem[] = [];
    const { items: projects } = await this.getProjects(user, orgId);
    const { items: docs } = await this.getDocuments(user, orgId, docsStore);
    const { items: decisions } = await this.getDecisions(user, orgId, decisionsStore);
    const { items: incidents } = await this.getIncidents(user, orgId, incidentsStore);
    const { items: alerts } = await this.getAlerts(user, orgId, alertsStore);

    for (const p of projects) {
      if (`${p.name} ${p.code} ${p.description} ${p.technologies.join(' ')}`.toLowerCase().includes(q)) {
        results.push({ id: p.id, kind: 'project', title: p.name, subtitle: `${p.code} · ${p.department}`, route: '/projects', projectId: p.id });
      }
    }
    for (const d of docs) {
      if (`${d.title} ${d.folderPath} ${d.sections.map((s) => s.excerpt).join(' ')}`.toLowerCase().includes(q)) {
        results.push({ id: d.id, kind: 'document', title: d.title, subtitle: `${d.fileType} · ${d.folderPath}`, route: '/documents', projectId: d.projectId });
      }
    }
    for (const dec of decisions) {
      if (`${dec.code} ${dec.title} ${dec.rationale}`.toLowerCase().includes(q)) {
        results.push({ id: dec.id, kind: 'decision', title: `${dec.code}: ${dec.title}`, subtitle: dec.decisionMaker, route: '/decisions', projectId: dec.projectId });
      }
    }
    for (const inc of incidents) {
      if (`${inc.code} ${inc.title} ${inc.rootCause} ${inc.solution}`.toLowerCase().includes(q)) {
        results.push({ id: inc.id, kind: 'incident', title: `${inc.code}: ${inc.title}`, subtitle: `${inc.severity} · ${inc.status}`, route: '/incidents', projectId: inc.projectId });
      }
    }
    for (const alt of alerts) {
      if (`${alt.title} ${alt.explanation}`.toLowerCase().includes(q)) {
        results.push({ id: alt.id, kind: 'alert', title: alt.title, subtitle: `${alt.severity} alert`, route: '/alerts', projectId: alt.affectedProjectId });
      }
    }
    return results.slice(0, 12);
  }

  /**
   * Simulates grounded RAG Q&A with strict pre-retrieval RBAC filtering and
   * post-generation citation permission revalidation. Never fabricates citations.
   */
  async queryAssistant(params: {
    user: UserProfile;
    orgId: string;
    prompt: string;
    docsStore: KnowledgeDocument[];
    decisionsStore: DecisionRecord[];
    incidentsStore: IncidentRecord[];
    history: ChatMessage[];
  }): Promise<ChatMessage> {
    const { user, orgId, prompt, docsStore, decisionsStore, incidentsStore } = params;
    const orgDocs = docsStore.filter((d) => d.orgId === orgId && d.ingestionStatus === 'Published');
    const { allowed: permittedDocs, deniedCount } = filterAuthorised(user, orgId, orgDocs);

    const tokens = prompt
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length >= 3);

    const scored = permittedDocs
      .map((doc) => {
        const haystack = [
          doc.title,
          doc.folderPath,
          ...doc.sections.map((s) => `${s.heading} ${s.excerpt}`),
          ...doc.extractedEntities.technologies,
          ...doc.extractedEntities.rootCauses,
          ...doc.extractedEntities.solutions,
        ]
          .join(' ')
          .toLowerCase();

        let hits = 0;
        for (const tok of tokens) {
          if (haystack.includes(tok)) hits += 1;
        }
        return { doc, hits, score: tokens.length > 0 ? Math.min(0.96, 0.45 + hits * 0.11) : 0 };
      })
      .filter((x) => x.hits > 0 && x.doc.sections.length > 0)
      .sort((a, b) => b.hits - a.hits);

    // Check if the query specifically targets restricted HR/Executive topics that were filtered out
    const restrictedDocs = orgDocs.filter((d) => !canAccessResource(user, orgId, d));
    const restrictedHit = restrictedDocs.some((d) => {
      const text = `${d.title} ${d.sections.map((s) => s.excerpt).join(' ')}`.toLowerCase();
      return tokens.some((t) => text.includes(t));
    });

    if (scored.length === 0) {
      const boundaryMsg = restrictedHit
        ? `Insufficient authorised evidence in your current role (${ROLE_MATRICES[user.role].label}). Note: ${deniedCount} restricted document(s) in this organisation were excluded prior to retrieval due to RBAC/confidentiality policy.`
        : 'Insufficient verified evidence in your authorised knowledge corpus to answer that reliably. Try asking about Checkout Core Redis retries (INC-2024-042), Payment Gateway PgBouncer pooling (ADR-029), Observability SLOs, or upload supporting documents first.';

      return {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: boundaryMsg,
        timestamp: new Date().toISOString(),
        confidence: 0.18,
        insufficientEvidence: true,
        filteredByPermissionCount: restrictedHit ? deniedCount : 0,
        citations: [],
      };
    }

    const topMatches = scored.slice(0, 3);
    // Revalidate citation permissions explicitly before returning
    const citations: ChatCitation[] = topMatches
      .filter(({ doc }) => canAccessResource(user, orgId, doc))
      .map(({ doc, score }, idx) => {
        const sec = doc.sections[0];
        return {
          id: `cit-${Date.now()}-${idx}`,
          documentId: doc.id,
          documentTitle: doc.title,
          sectionHeading: sec.heading,
          pageNumber: sec.pageNumber,
          passage: sec.excerpt,
          relevance: Number(score.toFixed(2)),
          confidentiality: doc.confidentiality,
        };
      });

    const relatedDecs = decisionsStore.filter(
      (dec) =>
        dec.orgId === orgId &&
        canAccessResource(user, orgId, dec) &&
        citations.some((c) => dec.evidenceDocIds.includes(c.documentId)),
    );
    const relatedIncs = incidentsStore.filter(
      (inc) =>
        inc.orgId === orgId &&
        canAccessResource(user, orgId, inc) &&
        citations.some((c) => inc.relatedDocIds.includes(c.documentId)),
    );

    const summaryLines = citations.map(
      (c, i) => `[${i + 1}] **${c.documentTitle}** (${c.sectionHeading}, p.${c.pageNumber}): "${c.passage}"`,
    );

    const decisionLine =
      relatedDecs.length > 0
        ? `\n\nLinked Decision DNA: ${relatedDecs.map((d) => `${d.code} (${d.title} — ${d.validity})`).join('; ')}.`
        : '';
    const incidentLine =
      relatedIncs.length > 0
        ? `\n\nLinked Incidents: ${relatedIncs.map((inc) => `${inc.code} (${inc.status}, ${inc.severity})`).join('; ')}.`
        : '';

    const permissionNote =
      restrictedHit && deniedCount > 0
        ? `\n\nSecurity note: ${deniedCount} restricted document(s) were filtered prior to retrieval for your current role.`
        : '';

    const avgConfidence =
      citations.reduce((acc, c) => acc + c.relevance, 0) / Math.max(1, citations.length);

    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      content: `Based on ${citations.length} authorised source(s) in your organisation's memory (DEMO synthesis over verified excerpts):\n\n${summaryLines.join('\n')}${decisionLine}${incidentLine}${permissionNote}`,
      timestamp: new Date().toISOString(),
      confidence: Number(avgConfidence.toFixed(2)),
      insufficientEvidence: false,
      filteredByPermissionCount: restrictedHit ? deniedCount : 0,
      citations,
    };
  }
}

export const echoService = new EchoService();
export type { AlertStatus, ForesightFeedback };
