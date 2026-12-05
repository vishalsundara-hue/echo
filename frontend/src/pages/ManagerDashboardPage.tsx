import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FolderKanban,
  GitBranch,
  History,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  KpiCard,
  PageHeader,
  SecurityBoundaryNotice,
} from '@/components/ui/state-views';
import { CompactGraphPreview } from '@/components/knowledge/CompactGraphPreview';
import { useEcho } from '@/context/EchoContext';
import { echoService } from '@/services/echoService';
import { formatDateTime, formatPercent } from '@/lib/utils';
import type {
  DecisionRecord,
  ForesightDiscovery,
  GraphEdge,
  GraphNode,
  IncidentRecord,
  Project,
} from '@/types/echo';

export function ManagerDashboardPage() {
  const {
    activeOrgId,
    activeOrg,
    currentUser,
    decisions,
    incidents,
    discoveries,
    updateDecisionStatus,
    openCitationSource,
  } = useEcho();

  const [projects, setProjects] = React.useState<Project[]>([]);
  const [scopedDecisions, setScopedDecisions] = React.useState<DecisionRecord[]>([]);
  const [scopedIncidents, setScopedIncidents] = React.useState<IncidentRecord[]>([]);
  const [scopedDiscoveries, setScopedDiscoveries] = React.useState<ForesightDiscovery[]>([]);
  const [graphData, setGraphData] = React.useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({
    nodes: [],
    edges: [],
  });

  React.useEffect(() => {
    let alive = true;
    Promise.all([
      echoService.getProjects(currentUser, activeOrgId),
      echoService.getDecisions(currentUser, activeOrgId, decisions),
      echoService.getIncidents(currentUser, activeOrgId, incidents),
      echoService.getDiscoveries(currentUser, activeOrgId, discoveries),
      echoService.getKnowledgeGraph(currentUser, activeOrgId),
    ]).then(([projRes, decRes, incRes, discRes, graphRes]) => {
      if (!alive) return;
      setProjects(projRes.items);
      setScopedDecisions(decRes.items);
      setScopedIncidents(incRes.items);
      setScopedDiscoveries(discRes.items);
      setGraphData({ nodes: graphRes.nodes, edges: graphRes.edges });
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser, decisions, incidents, discoveries]);

  const openIncidents = scopedIncidents.filter(
    (i) => i.status === 'open' || i.status === 'investigating',
  );
  const awaitingDecisions = scopedDecisions.filter(
    (d) => d.status === 'awaiting_review' || d.validity === 'needs_review',
  );
  const atRiskProjects = projects.filter((p) => p.health !== 'healthy');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Project Overview"
        description={`Cross-project health, active risks, and historical foresight matches · ${activeOrg.name}`}
        badge={<Badge variant="warning">DEMO ONLY</Badge>}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link to="/incidents">Memory Replay</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/alerts">
                <Sparkles className="h-3.5 w-3.5" />
                Triage Foresight Alerts
              </Link>
            </Button>
          </>
        }
      />

      <SecurityBoundaryNotice
        scopeLabel={`${currentUser.role.toUpperCase()} scope · HR confidential and executive-only records remain isolated`}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Active Projects"
          value={projects.length}
          tone={atRiskProjects.length > 0 ? 'warning' : 'success'}
          meta={`${atRiskProjects.length} require attention`}
          icon={<FolderKanban className="h-4 w-4" />}
        />
        <KpiCard
          label="Open / Investigating Incidents"
          value={openIncidents.length}
          tone={openIncidents.length > 0 ? 'critical' : 'success'}
          meta="Across authorised delivery streams"
          icon={<Activity className="h-4 w-4" />}
        />
        <KpiCard
          label="Decisions Awaiting Review"
          value={awaitingDecisions.length}
          tone="accent"
          meta="Decision DNA sign-off queue"
          icon={<GitBranch className="h-4 w-4" />}
        />
        <KpiCard
          label="Historical Incident Matches"
          value={scopedDiscoveries.length}
          tone="warning"
          meta="Candidate echoes flagged by Foresight"
          icon={<History className="h-4 w-4" />}
        />
      </div>

      {/* Project Health Matrix */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Project Health & Knowledge Coverage</CardTitle>
            <CardDescription>Real-time delivery posture combined with documentation readiness</CardDescription>
          </div>
          <Link to="/projects" className="text-xs font-medium text-[#2563EB] hover:underline">
            Project directory
          </Link>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-5 py-2.5">Project</th>
                <th className="px-4 py-2.5">Health</th>
                <th className="px-4 py-2.5">Open Incidents</th>
                <th className="px-4 py-2.5">Knowledge Coverage</th>
                <th className="px-4 py-2.5">Lead</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3">
                    <div className="font-medium text-[#111827]">{p.name}</div>
                    <div className="font-mono text-[11px] text-[#64748B]">{p.code} · {p.department}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        p.health === 'healthy'
                          ? 'success'
                          : p.health === 'at_risk'
                            ? 'warning'
                            : 'critical'
                      }
                    >
                      {p.health.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#111827]">{p.openIncidentsCount}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#E5E7EB]">
                        <div
                          className="h-full rounded-full bg-[#2563EB]"
                          style={{ width: `${Math.round(p.knowledgeCoverage * 100)}%` }}
                        />
                      </div>
                      <span className="text-[#111827]">{formatPercent(p.knowledgeCoverage)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#64748B]">{p.lead}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Historical Incident Matches + Open Incidents */}
        <div className="space-y-5 lg:col-span-7">
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-[#D97706]" />
                  Historical Incident Matches & Active Risks
                </CardTitle>
                <CardDescription>
                  Candidate echoes surfaced from live GitHub PRs & deployments (similarity ≠ proof)
                </CardDescription>
              </div>
              <Link to="/alerts" className="text-xs font-medium text-[#2563EB] hover:underline">
                Inspect all
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-[#E5E7EB] p-0">
              {scopedDiscoveries.map((disc) => (
                <div key={disc.id} className="space-y-2 px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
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
                      <span className="font-mono text-xs text-[#2563EB]">{disc.triggerRef}</span>
                    </div>
                    <span className="text-xs text-[#64748B]">
                      Relevance {Math.round(disc.relevanceScore * 100)}% · Confidence{' '}
                      {Math.round(disc.confidenceScore * 100)}%
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#111827]">{disc.triggerSummary}</p>
                  <p className="text-xs text-[#475569]">
                    Matches historical: <strong>{disc.historicalTitle}</strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {disc.evidence[0] && (
                      <button
                        type="button"
                        onClick={() =>
                          openCitationSource(
                            disc.evidence[0].documentId,
                            disc.evidence[0].sectionTitle,
                          )
                        }
                        className="text-xs font-medium text-[#2563EB] hover:underline"
                      >
                        View supporting excerpt →
                      </button>
                    )}
                    <Badge variant="neutral" className="ml-auto capitalize">
                      Feedback: {disc.feedback}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <CompactGraphPreview
            nodes={graphData.nodes}
            edges={graphData.edges}
            title="Project Relationship Graph"
            subtitle="Cross-project dependencies, incidents, and Decision DNA links"
          />
        </div>

        {/* Decisions Awaiting Review + Project Timeline */}
        <div className="space-y-5 lg:col-span-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Decisions Awaiting Review</CardTitle>
                <CardDescription>Approve or review Decision DNA impacted by new signals</CardDescription>
              </div>
              <Link to="/decisions" className="text-xs font-medium text-[#2563EB] hover:underline">
                All decisions
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-[#E5E7EB] p-0">
              {awaitingDecisions.map((dec) => (
                <div key={dec.id} className="space-y-2 px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#6366F1]">
                      {dec.code}
                    </span>
                    <Badge variant="warning">{dec.status.replace('_', ' ')}</Badge>
                  </div>
                  <p className="text-xs font-medium text-[#111827]">{dec.title}</p>
                  <p className="text-[11px] text-[#64748B]">{dec.rationale}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateDecisionStatus(dec.id, 'approved')}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                      Approve
                    </Button>
                    {dec.evidenceDocIds[0] && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openCitationSource(dec.evidenceDocIds[0])}
                      >
                        Evidence
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#2563EB]" />
                  Recent Project Incident Timeline
                </CardTitle>
                <CardDescription>Reconstructed from commits, events, and Memory Replay</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {scopedIncidents.slice(0, 3).map((inc) => (
                <div key={inc.id} className="rounded-md border border-[#E5E7EB] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#111827]">
                      {inc.code}
                    </span>
                    <Badge
                      variant={
                        inc.status === 'resolved'
                          ? 'success'
                          : inc.status === 'mitigated'
                            ? 'accent'
                            : 'critical'
                      }
                    >
                      {inc.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#111827]">{inc.title}</p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Latest: {inc.timeline[inc.timeline.length - 1]?.title} ·{' '}
                    {formatDateTime(inc.occurredAt)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
