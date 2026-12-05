import * as React from 'react';
import {
  CheckCircle2,
  Database,
  KeyRound,
  Lock,
  Shield,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader, SecurityBoundaryNotice } from '@/components/ui/state-views';
import { useEcho } from '@/context/EchoContext';
import { ROLE_MATRICES } from '@/lib/permissions';
import { echoService } from '@/services/echoService';
import { formatDateTime } from '@/lib/utils';
import type { AuditLogEntry } from '@/types/echo';

export function SettingsPage() {
  const {
    activeOrgId,
    activeOrg,
    currentUser,
    roleMatrix,
    aiDatasets,
    approveAiDataset,
    triggerAdaptionRun,
  } = useEcho();

  const [auditLogs, setAuditLogs] = React.useState<AuditLogEntry[]>([]);

  React.useEffect(() => {
    let alive = true;
    echoService.getAuditLogs(currentUser, activeOrgId).then((logs) => {
      if (alive) setAuditLogs(logs);
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings, RBAC Governance & AI Improvement"
        description={`Microsoft Entra ID SSO architecture, role permissions, Adaption Labs datasets, and security audit logs · ${activeOrg.name}`}
        badge={<Badge variant="warning">DEMO ONLY</Badge>}
      />

      <SecurityBoundaryNotice scopeLabel={`Active tenant ${activeOrg.name} (${activeOrg.entraTenantId})`} />

      {/* Entra ID + Cloud Infrastructure Boundaries */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#2563EB]" />
                Microsoft Entra ID & Multi-Tenant Isolation
              </CardTitle>
              <CardDescription>
                Backend enforces JWT claims + PostgreSQL row-level security; email identity alone is never trusted
              </CardDescription>
            </div>
            <Badge variant="neutral">Integration-Ready</Badge>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex justify-between rounded border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2">
              <span className="text-[#64748B]">Organisation Tenant ID</span>
              <span className="font-mono text-[#111827]">{activeOrg.entraTenantId}</span>
            </div>
            <div className="flex justify-between rounded border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2">
              <span className="text-[#64748B]">Verified Domain</span>
              <span className="font-mono text-[#111827]">{activeOrg.domain}</span>
            </div>
            <div className="flex justify-between rounded border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2">
              <span className="text-[#64748B]">Key Management</span>
              <span className="font-mono text-[#111827]">Azure Key Vault + Managed Identity</span>
            </div>
            <div className="flex justify-between rounded border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2">
              <span className="text-[#64748B]">Document Storage</span>
              <span className="font-mono text-[#111827]">Private Azure Blob Storage (No SAS Public)</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[#6366F1]" />
                Live RAG vs Periodic AI Improvement Separation
              </CardTitle>
              <CardDescription>
                New documents become searchable immediately via pgvector / Azure AI Search without model retraining
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-[#475569]">
            <p className="leading-relaxed">
              Live RAG retrieval operates strictly inside tenant-isolated vector indexes with
              pre-retrieval RBAC filtering. Curated feedback datasets are PII-redacted, versioned,
              and require explicit Executive/Admin approval before periodic evaluation runs through{' '}
              <strong>Adaption Labs</strong>.
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">Live RAG: Isolated</Badge>
              <Badge variant="accent">PII Redaction: Mandatory</Badge>
              <Badge variant="indigo">Human Approval Gate: Active</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* RBAC Matrix */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#2563EB]" />
              RBAC & Resource Permission Matrix
            </CardTitle>
            <CardDescription>Enforced server-side across search, AI chat, citations, alerts, and downloads</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-5 py-2.5">Role</th>
                <th className="px-4 py-2.5">All Projects</th>
                <th className="px-4 py-2.5">HR Confidential</th>
                <th className="px-4 py-2.5">Executive Only</th>
                <th className="px-4 py-2.5">Approve Ingestion</th>
                <th className="px-4 py-2.5">Approve AI Datasets</th>
                <th className="px-4 py-2.5">Audit Logs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {Object.values(ROLE_MATRICES).map((m) => (
                <tr
                  key={m.role}
                  className={m.role === currentUser.role ? 'bg-[#EFF6FF]/50' : ''}
                >
                  <td className="px-5 py-3 font-medium text-[#111827]">
                    {m.label}{' '}
                    {m.role === currentUser.role && (
                      <Badge variant="accent" className="ml-1">
                        Active
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">{m.canViewAllProjects ? 'Yes' : 'Assigned only'}</td>
                  <td className="px-4 py-3">{m.canViewHrConfidential ? 'Yes' : 'Denied'}</td>
                  <td className="px-4 py-3">{m.canViewExecutiveOnly ? 'Yes' : 'Denied'}</td>
                  <td className="px-4 py-3">{m.canApproveIngestion ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">{m.canApproveAiDatasets ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">{m.canViewAuditLogs ? 'Yes' : 'Denied'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Adaption Labs Curated Datasets */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#2563EB]" />
              Adaption Labs — Curated & Anonymised Improvement Datasets
            </CardTitle>
            <CardDescription>
              Confidential data is never sent to external training services without redaction and explicit Executive/Admin approval
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-[#E5E7EB] p-0">
          {aiDatasets
            .filter((d) => d.orgId === activeOrgId)
            .map((ds) => (
              <div
                key={ds.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#111827]">{ds.name}</p>
                  <p className="mt-0.5 text-[#64748B]">
                    {ds.recordCount} anonymised records · {ds.redactedPiiCount} PII spans scrubbed ·
                    Eval accuracy:{' '}
                    {ds.evalAccuracy ? `${Math.round(ds.evalAccuracy * 100)}%` : 'Pending run'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      ds.approvalStatus === 'approved'
                        ? 'success'
                        : ds.approvalStatus === 'rejected'
                          ? 'critical'
                          : 'warning'
                    }
                  >
                    {ds.approvalStatus.replace('_', ' ')}
                  </Badge>
                  <Badge variant="neutral">Run: {ds.adaptionRunStatus}</Badge>

                  {roleMatrix.canApproveAiDatasets ? (
                    <>
                      {ds.approvalStatus === 'pending_approval' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => approveAiDataset(ds.id, true)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                          Approve Dataset
                        </Button>
                      )}
                      {ds.approvalStatus === 'approved' &&
                        ds.adaptionRunStatus === 'not_started' && (
                          <Button size="sm" onClick={() => triggerAdaptionRun(ds.id)}>
                            Run Adaption Eval
                          </Button>
                        )}
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                      <Lock className="h-3 w-3" /> Executive/Admin approval required
                    </span>
                  )}
                </div>
              </div>
            ))}
        </CardContent>
      </Card>

      {/* Audit Logs */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Admin Security & Permission Audit Logs</CardTitle>
            <CardDescription>
              Every RAG filter, citation revalidation, document preview, and webhook signature check is logged
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {!roleMatrix.canViewAuditLogs ? (
            <div className="flex items-center gap-2.5 p-5 text-xs text-[#64748B]">
              <Lock className="h-4 w-4 text-[#DC2626]" />
              <span>
                Audit logs are restricted to <strong>Executive / Admin</strong>. Switch to
                Executive/Admin in the Demo Role Switcher to inspect tenant security logs.
              </span>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB]">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={log.decision === 'ALLOW' ? 'success' : 'critical'}>
                        {log.decision}
                      </Badge>
                      <span className="font-mono font-semibold text-[#111827]">{log.action}</span>
                      <span className="text-[#64748B]">
                        {log.actorEmail} ({log.actorRole})
                      </span>
                    </div>
                    <p className="mt-0.5 text-[#475569]">
                      Resource <code className="font-mono">{log.resourceType}:{log.resourceId}</code>{' '}
                      — {log.reason}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
