export type RoleId = 'employee' | 'manager' | 'hr' | 'executive';

export type ConfidentialityLevel =
  | 'public_internal'
  | 'project_restricted'
  | 'hr_confidential'
  | 'executive_only';

export interface Organisation {
  id: string;
  name: string;
  slug: string;
  domain: string;
  entraTenantId: string;
  plan: 'Enterprise' | 'Scale';
  region: string;
}

export interface UserProfile {
  id: string;
  orgId: string;
  name: string;
  email: string;
  title: string;
  department: string;
  role: RoleId;
  assignedProjectIds: string[];
  entraObjectId: string;
  avatarInitials: string;
}

export interface RolePermissionMatrix {
  role: RoleId;
  label: string;
  description: string;
  canViewAllProjects: boolean;
  canViewHrConfidential: boolean;
  canViewExecutiveOnly: boolean;
  canApproveIngestion: boolean;
  canApproveAiDatasets: boolean;
  canManageIntegrations: boolean;
  canViewAuditLogs: boolean;
  dashboardRoute: string;
}

export type ProjectHealth = 'healthy' | 'at_risk' | 'critical';

export interface Project {
  id: string;
  orgId: string;
  code: string;
  name: string;
  department: string;
  lead: string;
  health: ProjectHealth;
  description: string;
  technologies: string[];
  activeMembers: number;
  openIncidentsCount: number;
  knowledgeCoverage: number; // 0..1
  confidentiality: ConfidentialityLevel;
  updatedAt: string;
}

export type IngestionStatus =
  | 'Uploaded'
  | 'Processing'
  | 'Approval Pending'
  | 'Published'
  | 'Failed';

export type KnowledgeValidity =
  | 'valid'
  | 'outdated'
  | 'conflicting'
  | 'superseded'
  | 'unverified';

export interface DocumentSection {
  id: string;
  heading: string;
  pageNumber: number;
  excerpt: string;
}

export interface DocumentVersion {
  version: string;
  updatedAt: string;
  updatedBy: string;
  changeNote: string;
}

export interface KnowledgeDocument {
  id: string;
  orgId: string;
  projectId: string;
  folderPath: string;
  title: string;
  fileName: string;
  fileType: 'PDF' | 'DOCX' | 'TXT' | 'Markdown' | 'Transcript' | 'Report';
  author: string;
  ingestionStatus: IngestionStatus;
  validity: KnowledgeValidity;
  supersededById?: string;
  duplicateOfId?: string;
  conflictWithId?: string;
  recommendedProjectId?: string;
  recommendedFolder?: string;
  needsHumanConfirmation?: boolean;
  confidentiality: ConfidentialityLevel;
  extractedEntities: {
    people: string[];
    technologies: string[];
    dates: string[];
    decisions: string[];
    incidents: string[];
    rootCauses: string[];
    solutions: string[];
    lessons: string[];
  };
  sections: DocumentSection[];
  versions: DocumentVersion[];
  createdAt: string;
  updatedAt: string;
  failureReason?: string;
}

export type DecisionStatus = 'proposed' | 'awaiting_review' | 'approved' | 'implemented';

export interface DecisionAlternative {
  option: string;
  reasonRejected: string;
}

export interface DecisionRecord {
  id: string;
  orgId: string;
  code: string;
  title: string;
  date: string;
  projectId: string;
  decisionMaker: string;
  status: DecisionStatus;
  rationale: string;
  evidenceDocIds: string[];
  alternativesRejected: DecisionAlternative[];
  expectedOutcome: string;
  actualOutcome: string;
  validity: 'valid' | 'needs_review' | 'superseded' | 'invalidated';
  confidenceScore: number;
  confidentiality: ConfidentialityLevel;
}

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';
export type IncidentStatus = 'open' | 'investigating' | 'mitigated' | 'resolved';

export interface IncidentTimelineEvent {
  id: string;
  timestamp: string;
  type: 'document' | 'event' | 'decision' | 'solution' | 'outcome' | 'github';
  title: string;
  detail: string;
  actor: string;
  sourceDocId?: string;
}

export interface IncidentRecord {
  id: string;
  orgId: string;
  code: string;
  title: string;
  projectId: string;
  department: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  occurredAt: string;
  resolvedAt?: string;
  rootCause: string;
  solution: string;
  technologies: string[];
  relatedDocIds: string[];
  relatedDecisionIds: string[];
  historicalMatchIds: string[];
  timeline: IncidentTimelineEvent[];
  confidentiality: ConfidentialityLevel;
}

export type GraphNodeType =
  | 'project'
  | 'document'
  | 'decision'
  | 'incident'
  | 'person'
  | 'technology'
  | 'solution';

export type GraphRelationType =
  | 'CAUSED'
  | 'RESOLVED_BY'
  | 'DECIDED_IN'
  | 'RELATED_TO'
  | 'SUPERSEDES'
  | 'AFFECTS'
  | 'SUPPORTED_BY';

export interface GraphNode {
  id: string;
  orgId: string;
  projectId?: string;
  label: string;
  type: GraphNodeType;
  summary: string;
  date: string;
  confidentiality: ConfidentialityLevel;
  sourceRef?: string;
  metrics?: Record<string, string | number>;
}

export interface GraphEdge {
  id: string;
  orgId: string;
  source: string;
  target: string;
  relation: GraphRelationType;
  weight: number; // 0..1
  evidenceNote: string;
}

export type AlertType =
  | 'historical_knowledge_warning'
  | 'potential_project_risk'
  | 'document_conflict'
  | 'outdated_knowledge'
  | 'unresolved_incident';

export type AlertStatus =
  | 'unread'
  | 'read'
  | 'acknowledged'
  | 'assigned'
  | 'dismissed'
  | 'resolved'
  | 'escalated';

export interface AlertAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  note: string;
}

export interface AlertEvidence {
  documentId: string;
  documentTitle: string;
  sectionTitle: string;
  pageNumber: number;
  excerpt: string;
  similarityScore: number;
}

export interface EchoAlert {
  id: string;
  orgId: string;
  type: AlertType;
  title: string;
  severity: IncidentSeverity;
  confidence: number;
  explanation: string;
  affectedProjectId: string;
  recommendedAction: string;
  status: AlertStatus;
  assignedTo?: string;
  createdAt: string;
  evidence: AlertEvidence[];
  auditHistory: AlertAuditEntry[];
  confidentiality: ConfidentialityLevel;
}

export type ForesightFeedback = 'pending' | 'accepted' | 'dismissed' | 'correct' | 'incorrect';

export interface ForesightDiscovery {
  id: string;
  orgId: string;
  triggerSource: 'github_pr' | 'github_issue' | 'github_commit' | 'github_deployment' | 'document_upload';
  triggerRef: string;
  triggerSummary: string;
  affectedProjectId: string;
  historicalRefId: string;
  historicalTitle: string;
  historicalDate: string;
  comparisonMatrix: {
    sharedTechnologies: string[];
    sharedEntities: string[];
    contextOverlap: string;
    keyDifferenceCaveat: string;
  };
  relevanceScore: number;
  confidenceScore: number;
  severity: IncidentSeverity;
  recommendation: string;
  evidence: AlertEvidence[];
  feedback: ForesightFeedback;
  feedbackNote?: string;
  deduplicationKey: string;
  createdAt: string;
  confidentiality: ConfidentialityLevel;
}

export interface GitHubActivityEvent {
  id: string;
  orgId: string;
  projectId: string;
  repo: string;
  eventType: 'pull_request' | 'issue' | 'commit' | 'deployment';
  refNumber: string;
  title: string;
  author: string;
  timestamp: string;
  status: 'matched_warning' | 'verified_clear' | 'deduplicated';
  confidenceThresholdMet: boolean;
  linkedDiscoveryId?: string;
}

export interface ChatCitation {
  id: string;
  documentId: string;
  documentTitle: string;
  sectionHeading: string;
  pageNumber: number;
  passage: string;
  relevance: number;
  confidentiality: ConfidentialityLevel;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  confidence?: number;
  insufficientEvidence?: boolean;
  filteredByPermissionCount?: number;
  citations?: ChatCitation[];
}

export interface ChatConversation {
  id: string;
  orgId: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface AuditLogEntry {
  id: string;
  orgId: string;
  timestamp: string;
  actorEmail: string;
  actorRole: RoleId;
  action: string;
  resourceType: string;
  resourceId: string;
  decision: 'ALLOW' | 'DENY';
  reason: string;
}

export interface AiDatasetRecord {
  id: string;
  orgId: string;
  name: string;
  recordCount: number;
  redactedPiiCount: number;
  approvalStatus: 'pending_approval' | 'approved' | 'rejected';
  approvedBy?: string;
  createdAt: string;
  adaptionRunStatus: 'not_started' | 'queued' | 'evaluating' | 'completed';
  evalAccuracy?: number;
}
