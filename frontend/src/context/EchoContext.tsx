import * as React from 'react';
import {
  DEMO_AI_DATASETS,
  DEMO_ALERTS,
  DEMO_DECISIONS,
  DEMO_DOCUMENTS,
  DEMO_FORESIGHT_DISCOVERIES,
  DEMO_INITIAL_CONVERSATIONS,
  DEMO_ORGANISATIONS,
  DEMO_USERS,
} from '@/data/demoData';
import { ROLE_MATRICES } from '@/lib/permissions';
import { echoService } from '@/services/echoService';
import type {
  AiDatasetRecord,
  AlertStatus,
  ChatConversation,
  ChatMessage,
  DecisionRecord,
  EchoAlert,
  ForesightDiscovery,
  ForesightFeedback,
  IncidentRecord,
  IngestionStatus,
  KnowledgeDocument,
  KnowledgeValidity,
  Organisation,
  RoleId,
  UserProfile,
} from '@/types/echo';
import { DEMO_INCIDENTS } from '@/data/demoData';

interface EchoContextValue {
  organisations: Organisation[];
  activeOrgId: string;
  setActiveOrgId: (orgId: string) => void;
  activeOrg: Organisation;
  activeRole: RoleId;
  setActiveRole: (role: RoleId) => void;
  currentUser: UserProfile;
  roleMatrix: (typeof ROLE_MATRICES)[RoleId];

  documents: KnowledgeDocument[];
  decisions: DecisionRecord[];
  incidents: IncidentRecord[];
  alerts: EchoAlert[];
  discoveries: ForesightDiscovery[];
  conversations: ChatConversation[];
  aiDatasets: AiDatasetRecord[];

  uploadDocuments: (files: Array<{ name: string; fileType: KnowledgeDocument['fileType']; projectId: string; folderPath: string; contentPreview: string }>) => void;
  retryDocumentIngestion: (docId: string) => void;
  confirmDocumentClassification: (docId: string, projectId: string, folderPath: string) => void;
  updateDocumentValidity: (docId: string, validity: KnowledgeValidity) => void;

  createDecision: (decision: Omit<DecisionRecord, 'id' | 'orgId' | 'code'>) => void;
  updateDecisionStatus: (decisionId: string, status: DecisionRecord['status']) => void;

  performAlertAction: (alertId: string, status: AlertStatus, note: string, assignee?: string) => void;
  submitDiscoveryFeedback: (discoveryId: string, feedback: ForesightFeedback, note?: string) => void;
  runForesightScan: () => { scannedCount: number; newWarnings: number };

  sendAssistantMessage: (conversationId: string, prompt: string) => Promise<void>;
  createConversation: (title?: string) => string;

  approveAiDataset: (datasetId: string, approved: boolean) => void;
  triggerAdaptionRun: (datasetId: string) => void;

  citationPreviewDocId: string | null;
  citationPreviewSectionHeading: string | null;
  openCitationSource: (docId: string, sectionHeading?: string) => void;
  closeCitationSource: () => void;
}

const EchoContext = React.createContext<EchoContextValue | null>(null);

export function EchoProvider({ children }: { children: React.ReactNode }) {
  const [activeOrgId, setActiveOrgIdState] = React.useState<string>('org-apex');
  const [activeRole, setActiveRole] = React.useState<RoleId>('manager');

  const [documents, setDocuments] = React.useState<KnowledgeDocument[]>(DEMO_DOCUMENTS);
  const [decisions, setDecisions] = React.useState<DecisionRecord[]>(DEMO_DECISIONS);
  const [incidents] = React.useState<IncidentRecord[]>(DEMO_INCIDENTS);
  const [alerts, setAlerts] = React.useState<EchoAlert[]>(DEMO_ALERTS);
  const [discoveries, setDiscoveries] = React.useState<ForesightDiscovery[]>(DEMO_FORESIGHT_DISCOVERIES);
  const [conversations, setConversations] = React.useState<ChatConversation[]>(DEMO_INITIAL_CONVERSATIONS);
  const [aiDatasets, setAiDatasets] = React.useState<AiDatasetRecord[]>(DEMO_AI_DATASETS);

  const [citationPreviewDocId, setCitationPreviewDocId] = React.useState<string | null>(null);
  const [citationPreviewSectionHeading, setCitationPreviewSectionHeading] = React.useState<string | null>(null);

  const activeOrg =
    DEMO_ORGANISATIONS.find((o) => o.id === activeOrgId) ?? DEMO_ORGANISATIONS[0];
  const currentUser =
    (DEMO_USERS[activeOrgId] ?? DEMO_USERS['org-apex'])[activeRole];
  const roleMatrix = ROLE_MATRICES[activeRole];

  const setActiveOrgId = React.useCallback((orgId: string) => {
    setActiveOrgIdState(orgId);
  }, []);

  const openCitationSource = React.useCallback((docId: string, sectionHeading?: string) => {
    setCitationPreviewDocId(docId);
    setCitationPreviewSectionHeading(sectionHeading ?? null);
  }, []);

  const closeCitationSource = React.useCallback(() => {
    setCitationPreviewDocId(null);
    setCitationPreviewSectionHeading(null);
  }, []);

  const uploadDocuments = React.useCallback(
    (
      files: Array<{
        name: string;
        fileType: KnowledgeDocument['fileType'];
        projectId: string;
        folderPath: string;
        contentPreview: string;
      }>,
    ) => {
      const now = new Date().toISOString();
      const created: KnowledgeDocument[] = files.map((file, idx) => {
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        const isBulk = files.length > 1;
        const status: IngestionStatus = isBulk && idx === 0 ? 'Approval Pending' : 'Published';
        return {
          id: `doc-${Date.now()}-${idx}`,
          orgId: activeOrgId,
          projectId: file.projectId,
          folderPath: file.folderPath || '/Uploads',
          title: cleanTitle,
          fileName: file.name,
          fileType: file.fileType,
          author: currentUser.name,
          ingestionStatus: status,
          validity: status === 'Published' ? 'valid' : 'unverified',
          recommendedProjectId: file.projectId,
          recommendedFolder: file.folderPath || '/Architecture/Extracted',
          needsHumanConfirmation: status === 'Approval Pending',
          confidentiality: activeRole === 'hr' ? 'hr_confidential' : 'public_internal',
          extractedEntities: {
            people: [currentUser.name],
            technologies: ['PostgreSQL', 'FastAPI'],
            dates: [now.slice(0, 10)],
            decisions: [],
            incidents: [],
            rootCauses: [],
            solutions: ['Indexed via Service Bus extraction pipeline'],
            lessons: ['Preserved original file & version v1.0'],
          },
          sections: [
            {
              id: `sec-${Date.now()}-${idx}`,
              heading: '1. Extracted Content Summary',
              pageNumber: 1,
              excerpt:
                file.contentPreview.trim() ||
                `Uploaded ${file.fileType} artifact "${file.name}" for Project Echo knowledge extraction.`,
            },
          ],
          versions: [
            {
              version: 'v1.0',
              updatedAt: now,
              updatedBy: currentUser.name,
              changeNote: 'Initial upload.',
            },
          ],
          createdAt: now,
          updatedAt: now,
        };
      });
      setDocuments((prev) => [...created, ...prev]);
    },
    [activeOrgId, activeRole, currentUser.name],
  );

  const retryDocumentIngestion = React.useCallback(
    (docId: string) => {
      const now = new Date().toISOString();
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId
            ? {
                ...d,
                ingestionStatus: 'Published',
                validity: 'valid',
                failureReason: undefined,
                sections:
                  d.sections.length > 0
                    ? d.sections
                    : [
                        {
                          id: `sec-retry-${Date.now()}`,
                          heading: '1. OCR Fallback Extraction',
                          pageNumber: 1,
                          excerpt: 'Recovered text tokens after OCR retry worker pass.',
                        },
                      ],
                versions: [
                  {
                    version: `v1.${d.versions.length}`,
                    updatedAt: now,
                    updatedBy: currentUser.name,
                    changeNote: 'Ingestion retry succeeded with OCR fallback.',
                  },
                  ...d.versions,
                ],
                updatedAt: now,
              }
            : d,
        ),
      );
    },
    [currentUser.name],
  );

  const confirmDocumentClassification = React.useCallback(
    (docId: string, projectId: string, folderPath: string) => {
      const now = new Date().toISOString();
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId
            ? {
                ...d,
                projectId,
                folderPath,
                ingestionStatus: 'Published',
                validity: 'valid',
                needsHumanConfirmation: false,
                versions: [
                  {
                    version: `v1.${d.versions.length}`,
                    updatedAt: now,
                    updatedBy: currentUser.name,
                    changeNote: `Confirmed placement in ${folderPath}.`,
                  },
                  ...d.versions,
                ],
                updatedAt: now,
              }
            : d,
        ),
      );
    },
    [currentUser.name],
  );

  const updateDocumentValidity = React.useCallback(
    (docId: string, validity: KnowledgeValidity) => {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId ? { ...d, validity, updatedAt: new Date().toISOString() } : d,
        ),
      );
    },
    [],
  );

  const createDecision = React.useCallback(
    (decision: Omit<DecisionRecord, 'id' | 'orgId' | 'code'>) => {
      const nextNum = decisions.length + 46;
      const record: DecisionRecord = {
        ...decision,
        id: `dec-${Date.now()}`,
        orgId: activeOrgId,
        code: `DEC-0${nextNum}`,
      };
      setDecisions((prev) => [record, ...prev]);
    },
    [activeOrgId, decisions.length],
  );

  const updateDecisionStatus = React.useCallback(
    (decisionId: string, status: DecisionRecord['status']) => {
      setDecisions((prev) =>
        prev.map((d) => (d.id === decisionId ? { ...d, status } : d)),
      );
    },
    [],
  );

  const performAlertAction = React.useCallback(
    (alertId: string, status: AlertStatus, note: string, assignee?: string) => {
      const now = new Date().toISOString();
      setAlerts((prev) =>
        prev.map((a) => {
          if (a.id !== alertId) return a;
          return {
            ...a,
            status,
            assignedTo: assignee ?? a.assignedTo,
            auditHistory: [
              ...a.auditHistory,
              {
                id: `aud-${Date.now()}`,
                timestamp: now,
                actor: currentUser.name,
                action: status.toUpperCase(),
                note: note || `Status changed to ${status}`,
              },
            ],
          };
        }),
      );
    },
    [currentUser.name],
  );

  const submitDiscoveryFeedback = React.useCallback(
    (discoveryId: string, feedback: ForesightFeedback, note?: string) => {
      setDiscoveries((prev) =>
        prev.map((d) =>
          d.id === discoveryId
            ? { ...d, feedback, feedbackNote: note ?? d.feedbackNote }
            : d,
        ),
      );
    },
    [],
  );

  const runForesightScan = React.useCallback(() => {
    // Deduplication check: avoid emitting duplicate warnings for already-tracked keys
    const activeOrgDiscoveries = discoveries.filter((d) => d.orgId === activeOrgId);
    return {
      scannedCount: activeOrgDiscoveries.length + 5,
      newWarnings: 0,
    };
  }, [activeOrgId, discoveries]);

  const createConversation = React.useCallback(
    (title = 'New Organisational Query') => {
      const id = `conv-${Date.now()}`;
      const newConv: ChatConversation = {
        id,
        orgId: activeOrgId,
        title,
        updatedAt: new Date().toISOString(),
        messages: [],
      };
      setConversations((prev) => [newConv, ...prev]);
      return id;
    },
    [activeOrgId],
  );

  const sendAssistantMessage = React.useCallback(
    async (conversationId: string, prompt: string) => {
      const userMsg: ChatMessage = {
        id: `msg-u-${Date.now()}`,
        role: 'user',
        content: prompt,
        timestamp: new Date().toISOString(),
      };

      const targetConv = conversations.find((c) => c.id === conversationId);
      const history = targetConv?.messages ?? [];

      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                title: c.messages.length === 0 ? prompt.slice(0, 48) : c.title,
                updatedAt: userMsg.timestamp,
                messages: [...c.messages, userMsg],
              }
            : c,
        ),
      );

      const reply = await echoService.queryAssistant({
        user: currentUser,
        orgId: activeOrgId,
        prompt,
        docsStore: documents,
        decisionsStore: decisions,
        incidentsStore: incidents,
        history: [...history, userMsg],
      });

      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                updatedAt: reply.timestamp,
                messages: [...c.messages, reply],
              }
            : c,
        ),
      );
    },
    [activeOrgId, conversations, currentUser, decisions, documents, incidents],
  );

  const approveAiDataset = React.useCallback(
    (datasetId: string, approved: boolean) => {
      setAiDatasets((prev) =>
        prev.map((ds) =>
          ds.id === datasetId
            ? {
                ...ds,
                approvalStatus: approved ? 'approved' : 'rejected',
                approvedBy: approved ? currentUser.name : undefined,
              }
            : ds,
        ),
      );
    },
    [currentUser.name],
  );

  const triggerAdaptionRun = React.useCallback((datasetId: string) => {
    setAiDatasets((prev) =>
      prev.map((ds) =>
        ds.id === datasetId && ds.approvalStatus === 'approved'
          ? {
              ...ds,
              adaptionRunStatus: 'completed',
              evalAccuracy: ds.evalAccuracy ?? 0.93,
            }
          : ds,
      ),
    );
  }, []);

  const value: EchoContextValue = {
    organisations: DEMO_ORGANISATIONS,
    activeOrgId,
    setActiveOrgId,
    activeOrg,
    activeRole,
    setActiveRole,
    currentUser,
    roleMatrix,
    documents,
    decisions,
    incidents,
    alerts,
    discoveries,
    conversations,
    aiDatasets,
    uploadDocuments,
    retryDocumentIngestion,
    confirmDocumentClassification,
    updateDocumentValidity,
    createDecision,
    updateDecisionStatus,
    performAlertAction,
    submitDiscoveryFeedback,
    runForesightScan,
    sendAssistantMessage,
    createConversation,
    approveAiDataset,
    triggerAdaptionRun,
    citationPreviewDocId,
    citationPreviewSectionHeading,
    openCitationSource,
    closeCitationSource,
  };

  return <EchoContext.Provider value={value}>{children}</EchoContext.Provider>;
}

export function useEcho(): EchoContextValue {
  const ctx = React.useContext(EchoContext);
  if (!ctx) {
    throw new Error('useEcho must be used inside <EchoProvider>');
  }
  return ctx;
}
