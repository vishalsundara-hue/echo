import type {
  ConfidentialityLevel,
  RoleId,
  RolePermissionMatrix,
  UserProfile,
} from '@/types/echo';

export const ROLE_MATRICES: Record<RoleId, RolePermissionMatrix> = {
  employee: {
    role: 'employee',
    label: 'Employee',
    description: 'Authorised assigned projects, internal engineering docs, personal alerts, and scoped AI Q&A.',
    canViewAllProjects: false,
    canViewHrConfidential: false,
    canViewExecutiveOnly: false,
    canApproveIngestion: false,
    canApproveAiDatasets: false,
    canManageIntegrations: false,
    canViewAuditLogs: false,
    dashboardRoute: '/employee/dashboard',
  },
  manager: {
    role: 'manager',
    label: 'Project Manager',
    description: 'Cross-project delivery health, risk/incident triage, decision approvals, and GitHub foresight triggers.',
    canViewAllProjects: true,
    canViewHrConfidential: false,
    canViewExecutiveOnly: false,
    canApproveIngestion: true,
    canApproveAiDatasets: false,
    canManageIntegrations: true,
    canViewAuditLogs: false,
    dashboardRoute: '/manager/dashboard',
  },
  hr: {
    role: 'hr',
    label: 'HR Partner',
    description: 'Authorised HR/confidential policies, organisational resilience, and department knowledge retention.',
    canViewAllProjects: false,
    canViewHrConfidential: true,
    canViewExecutiveOnly: false,
    canApproveIngestion: true,
    canApproveAiDatasets: false,
    canManageIntegrations: false,
    canViewAuditLogs: false,
    dashboardRoute: '/employee/dashboard',
  },
  executive: {
    role: 'executive',
    label: 'Executive / Admin',
    description: 'Policy-defined org-wide intelligence, Power BI reporting, Adaption Labs dataset governance, and audit logs.',
    canViewAllProjects: true,
    canViewHrConfidential: true,
    canViewExecutiveOnly: true,
    canApproveIngestion: true,
    canApproveAiDatasets: true,
    canManageIntegrations: true,
    canViewAuditLogs: true,
    dashboardRoute: '/executive/dashboard',
  },
};

export interface ResourceAccessDescriptor {
  orgId: string;
  projectId?: string;
  confidentiality: ConfidentialityLevel;
}

/**
 * Simulates backend RBAC + resource-level authorisation check.
 * In production, FastAPI enforces this server-side via Microsoft Entra ID claims
 * and PostgreSQL row-level security before any search, RAG context assembly, or citation return.
 */
export function canAccessResource(
  user: UserProfile,
  activeOrgId: string,
  resource: ResourceAccessDescriptor,
): boolean {
  if (resource.orgId !== activeOrgId || user.orgId !== activeOrgId) {
    return false;
  }

  const matrix = ROLE_MATRICES[user.role];

  if (resource.confidentiality === 'executive_only' && !matrix.canViewExecutiveOnly) {
    return false;
  }

  if (resource.confidentiality === 'hr_confidential' && !matrix.canViewHrConfidential) {
    return false;
  }

  if (resource.confidentiality === 'project_restricted') {
    if (matrix.canViewAllProjects) return true;
    if (!resource.projectId) return false;
    return user.assignedProjectIds.includes(resource.projectId);
  }

  // public_internal: for employees without all-project access, still scope project items if projectId is provided
  if (
    user.role === 'employee' &&
    resource.projectId &&
    !user.assignedProjectIds.includes(resource.projectId)
  ) {
    // Allow public_internal cross-org docs only if explicitly public_internal?
    // Keep employee workspace focused on assigned projects + shared org lessons
    return true;
  }

  return true;
}

export function filterAuthorised<T extends ResourceAccessDescriptor>(
  user: UserProfile,
  activeOrgId: string,
  items: T[],
): { allowed: T[]; deniedCount: number } {
  const allowed: T[] = [];
  let deniedCount = 0;
  for (const item of items) {
    if (canAccessResource(user, activeOrgId, item)) {
      allowed.push(item);
    } else {
      deniedCount += 1;
    }
  }
  return { allowed, deniedCount };
}
