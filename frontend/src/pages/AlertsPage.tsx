import * as React from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  FileText,
  GitPullRequest,
  History,
  Radar,
  ShieldAlert,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tabs';
import {
  EmptyState,
  PageHeader,
  SecurityBoundaryNotice,
} from '@/components/ui/state-views';
import { useEcho } from '@/context/EchoContext';
import { echoService } from '@/services/echoService';
import { formatDateTime } from '@/lib/utils';
import type {
  AlertStatus,
  EchoAlert,
  ForesightDiscovery,
  GitHubActivityEvent,
  Project,
} from '@/types/echo';

export function AlertsPage() {
  const {
    activeOrgId,
    currentUser,
    alerts,
    discoveries,
    performAlertAction,
    submitDiscoveryFeedback,
    runForesightScan,
    openCitationSource,
  } = useEcho();

  const [tab, setTab] = React.useState<'alerts' | 'foresight' | 'github'>('alerts');
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [scopedAlerts, setScopedAlerts] = React.useState<EchoAlert[]>([]);
  const [scopedDiscoveries, setScopedDiscoveries] = React.useState<ForesightDiscovery[]>([]);
  const [githubEvents, setGithubEvents] = React.useState<GitHubActivityEvent[]>([]);

  const [typeFilter, setTypeFilter] = React.useState('all');
  const [statusFilter, setStatusFilter] = React.useState('all');
  const [scanNotice, setScanNotice] = React.useState<string | null>(null);
  const [assigneeInput, setAssigneeInput] = React.useState('Marcus Vance');

  React.useEffect(() => {
    let alive = true;
    Promise.all([
      echoService.getProjects(currentUser, activeOrgId),
      echoService.getAlerts(currentUser, activeOrgId, alerts),
      echoService.getDiscoveries(currentUser, activeOrgId, discoveries),
      echoService.getGitHubEvents(currentUser, activeOrgId),
    ]).then(([projRes, alertRes, discRes, ghRes]) => {
      if (!alive) return;
      setProjects(projRes.items);
      setScopedAlerts(alertRes.items);
      setScopedDiscoveries(discRes.items);
      setGithubEvents(ghRes);
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser, alerts, discoveries]);

  const filteredAlerts = React.useMemo(() => {
    return scopedAlerts.filter((a) => {
      if (typeFilter !== 'all' && a.type !== typeFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      return true;
    });
  }, [scopedAlerts, typeFilter, statusFilter]);

  const handleScan = () => {
    const res = runForesightScan();
    setScanNotice(
      `Scanned ${res.scannedCount} recent activity & document signals. Deduplication prevented duplicate warnings (${res.newWarnings} new alerts emitted above 0.72 confidence threshold).`,
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Alert Centre & Organisational Foresight Engine"
        description="Proactively discovers forgotten historical experience relevant to live engineering activity, with evidence verification and feedback loops"
        actions={
          <Button size="sm" onClick={handleScan}>
            <Radar className="h-3.5 w-3.5" />
            Run Foresight Scan
          </Button>
        }
      />

      <SecurityBoundaryNotice scopeLabel={`${currentUser.role.toUpperCase()} alert & foresight stream`} />

      {scanNotice && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2.5 text-xs text-[#1E40AF]">
          <span>{scanNotice}</span>
          <button
            type="button"
            onClick={() => setScanNotice(null)}
            className="font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={tab}
          onChange={setTab}
          options={[
            { value: 'alerts', label: 'Alert Centre', count: scopedAlerts.length },
            { value: 'foresight', label: 'Foresight Discoveries', count: scopedDiscoveries.length },
            { value: 'github', label: 'Live Monitoring (GitHub)', count: githubEvents.length },
          ]}
        />

        {tab === 'alerts' && (
          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label="Filter by alert type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Alert Types</option>
              <option value="historical_knowledge_warning">Historical Knowledge Warning</option>
              <option value="potential_project_risk">Potential Project Risk</option>
              <option value="document_conflict">Document Conflict</option>
              <option value="outdated_knowledge">Outdated Knowledge</option>
              <option value="unresolved_incident">Unresolved Incident</option>
            </Select>
            <Select
              aria-label="Filter by alert status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="assigned">Assigned</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
              <option value="escalated">Escalated</option>
            </Select>
          </div>
        )}
      </div>

      {tab === 'alerts' && (
        <div className="space-y-4">
          {filteredAlerts.length === 0 ? (
            <EmptyState
              title="No alerts match your filters"
              description="All alerts in this filter view have been triaged or hidden by your RBAC policy."
            />
          ) : (
            filteredAlerts.map((alert) => {
              const proj = projects.find((p) => p.id === alert.affectedProjectId);
              return (
                <Card key={alert.id}>
                  <CardHeader>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            alert.severity === 'critical'
                              ? 'critical'
                              : alert.severity === 'high'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {alert.severity}
                        </Badge>
                        <Badge variant="indigo">{alert.type.replace(/_/g, ' ')}</Badge>
                        <span className="text-xs font-medium text-[#64748B]">
                          Confidence {Math.round(alert.confidence * 100)}%
                        </span>
                      </div>
                      <CardTitle className="mt-2">{alert.title}</CardTitle>
                      <CardDescription className="mt-0.5">
                        Affected Project: {proj?.name ?? alert.affectedProjectId} · Status:{' '}
                        <strong className="text-[#111827]">{alert.status}</strong>
                        {alert.assignedTo ? ` · Assigned to ${alert.assignedTo}` : ''}
                      </CardDescription>
                    </div>
                    <Bell className="h-4 w-4 text-[#64748B]" />
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Explanation
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                          {alert.explanation}
                        </p>
                      </div>
                      <div className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF]/40 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                          Recommended Action
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#1E3A8A]">
                          {alert.recommendedAction}
                        </p>
                      </div>
                    </div>

                    {/* Evidence */}
                    {alert.evidence.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-[#64748B]">Source Evidence:</span>
                        {alert.evidence.map((ev, i) => (
                          <Button
                            key={i}
                            size="sm"
                            variant="outline"
                            onClick={() => openCitationSource(ev.documentId, ev.sectionTitle)}
                          >
                            <FileText className="h-3 w-3" />
                            {ev.documentTitle.slice(0, 34)}… (p.{ev.pageNumber})
                          </Button>
                        ))}
                      </div>
                    )}

                    {/* Action Toolbar */}
                    <div className="flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-3">
                      {(
                        [
                          ['read', 'Mark Read'],
                          ['acknowledged', 'Acknowledge'],
                          ['resolved', 'Resolve'],
                          ['dismissed', 'Dismiss'],
                          ['escalated', 'Escalate'],
                        ] as Array<[AlertStatus, string]>
                      ).map(([status, label]) => (
                        <Button
                          key={status}
                          size="sm"
                          variant={alert.status === status ? 'default' : 'outline'}
                          onClick={() =>
                            performAlertAction(alert.id, status, `Action "${label}" triggered by ${currentUser.name}`)
                          }
                        >
                          {label}
                        </Button>
                      ))}

                      <div className="ml-auto flex items-center gap-1.5">
                        <Input
                          value={assigneeInput}
                          onChange={(e) => setAssigneeInput(e.target.value)}
                          className="h-8 w-36 text-xs"
                          aria-label="Assignee name"
                        />
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            performAlertAction(
                              alert.id,
                              'assigned',
                              `Assigned to ${assigneeInput}`,
                              assigneeInput,
                            )
                          }
                        >
                          Assign
                        </Button>
                      </div>
                    </div>

                    {/* Audit History */}
                    <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                      <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        <History className="h-3 w-3" />
                        Alert Audit History ({alert.auditHistory.length})
                      </p>
                      <div className="space-y-1">
                        {alert.auditHistory.map((h) => (
                          <div
                            key={h.id}
                            className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569]"
                          >
                            <span>
                              <strong className="font-mono text-[#111827]">{h.action}</strong> by{' '}
                              {h.actor} — {h.note}
                            </span>
                            <span className="font-mono text-[10px] text-[#64748B]">
                              {formatDateTime(h.timestamp)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === 'foresight' && (
        <div className="space-y-4">
          <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]">
            <strong>Foresight Principle:</strong> Similarity is a candidate signal only, NOT proof
            of identical root causes. Uncertain matches are never presented as guaranteed predictions.
          </div>

          {scopedDiscoveries.map((disc) => (
            <Card key={disc.id}>
              <CardHeader>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#2563EB]" />
                    <span className="font-mono text-xs font-semibold text-[#2563EB]">
                      {disc.triggerRef}
                    </span>
                    <Badge
                      variant={
                        disc.severity === 'critical'
                          ? 'critical'
                          : disc.severity === 'high'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {disc.severity}
                    </Badge>
                  </div>
                  <CardTitle className="mt-1.5">{disc.triggerSummary}</CardTitle>
                  <CardDescription className="mt-0.5">
                    Matched Historical Experience: <strong>{disc.historicalTitle}</strong> ({disc.historicalDate})
                  </CardDescription>
                </div>
                <div className="text-right text-xs">
                  <div className="font-semibold text-[#111827]">
                    Relevance {Math.round(disc.relevanceScore * 100)}%
                  </div>
                  <div className="text-[#64748B]">
                    Confidence {Math.round(disc.confidenceScore * 100)}%
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-md border border-[#E5E7EB] p-3 text-xs">
                    <p className="font-semibold text-[#111827]">Context & Technology Overlap</p>
                    <p className="mt-1 text-[#475569]">{disc.comparisonMatrix.contextOverlap}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {disc.comparisonMatrix.sharedTechnologies.map((t) => (
                        <Badge key={t} variant="accent">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB]/60 p-3 text-xs">
                    <p className="flex items-center gap-1.5 font-semibold text-[#92400E]">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Candidate Signal Caveat (Differences)
                    </p>
                    <p className="mt-1 text-[#78350F]">
                      {disc.comparisonMatrix.keyDifferenceCaveat}
                    </p>
                  </div>
                </div>

                <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-xs">
                  <strong className="text-[#111827]">Recommendation: </strong>
                  <span className="text-[#334155]">{disc.recommendation}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {disc.evidence.map((ev, i) => (
                      <Button
                        key={i}
                        size="sm"
                        variant="outline"
                        onClick={() => openCitationSource(ev.documentId, ev.sectionTitle)}
                      >
                        <FileText className="h-3 w-3" />
                        Cite: {ev.documentTitle.slice(0, 28)}…
                      </Button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-xs text-[#64748B]">
                      Outcome feedback ({disc.feedback}):
                    </span>
                    <Button
                      size="sm"
                      variant={disc.feedback === 'accepted' ? 'default' : 'outline'}
                      onClick={() => submitDiscoveryFeedback(disc.id, 'accepted')}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant={disc.feedback === 'correct' ? 'default' : 'outline'}
                      onClick={() => submitDiscoveryFeedback(disc.id, 'correct')}
                    >
                      <ThumbsUp className="h-3 w-3" />
                      Correct
                    </Button>
                    <Button
                      size="sm"
                      variant={disc.feedback === 'incorrect' ? 'destructive' : 'outline'}
                      onClick={() => submitDiscoveryFeedback(disc.id, 'incorrect')}
                    >
                      <ThumbsDown className="h-3 w-3" />
                      Incorrect
                    </Button>
                    <Button
                      size="sm"
                      variant={disc.feedback === 'dismissed' ? 'secondary' : 'ghost'}
                      onClick={() => submitDiscoveryFeedback(disc.id, 'dismissed')}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'github' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <GitPullRequest className="h-4 w-4 text-[#2563EB]" />
                GitHub Live Activity & Webhook Feed
              </CardTitle>
              <CardDescription>
                First live integration (issues, PRs, commits, deployments). Jira connector planned for Phase 2.
              </CardDescription>
            </div>
            <Badge variant="warning">DEMO WEBHOOK STREAM</Badge>
          </CardHeader>
          <CardContent className="divide-y divide-[#E5E7EB] p-0">
            {githubEvents.map((ev) => (
              <div key={ev.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="neutral" className="font-mono">
                      {ev.eventType}
                    </Badge>
                    <span className="font-mono font-semibold text-[#111827]">{ev.repo}</span>
                    <span className="font-mono text-[#2563EB]">{ev.refNumber}</span>
                  </div>
                  <p className="mt-1 font-medium text-[#111827]">{ev.title}</p>
                  <p className="mt-0.5 text-[#64748B]">
                    By {ev.author} · {formatDateTime(ev.timestamp)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {ev.status === 'matched_warning' ? (
                    <Badge variant="warning" className="gap-1">
                      <ShieldAlert className="h-3 w-3" />
                      Foresight Match (&gt;0.72)
                    </Badge>
                  ) : ev.status === 'deduplicated' ? (
                    <Badge variant="neutral">Deduplicated</Badge>
                  ) : (
                    <Badge variant="success" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified Clear
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
