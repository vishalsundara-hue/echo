import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  BarChart3,
  Building,
  CheckCircle2,
  ShieldAlert,
  TrendingUp,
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
import { formatPercent } from '@/lib/utils';
import type { DecisionRecord, GraphEdge, GraphNode, IncidentRecord, Project } from '@/types/echo';

const RISK_TREND_SERIES = [
  { month: 'Jul', prevented: 2, recurring: 4, coverage: 66 },
  { month: 'Aug', prevented: 3, recurring: 3, coverage: 70 },
  { month: 'Sep', prevented: 4, recurring: 3, coverage: 74 },
  { month: 'Oct', prevented: 5, recurring: 2, coverage: 79 },
  { month: 'Nov', prevented: 7, recurring: 1, coverage: 83 },
  { month: 'Dec', prevented: 8, recurring: 1, coverage: 85 },
];

export function ExecutiveDashboardPage() {
  const {
    activeOrgId,
    activeOrg,
    currentUser,
    decisions,
    incidents,
    alerts,
  } = useEcho();

  const [projects, setProjects] = React.useState<Project[]>([]);
  const [scopedDecisions, setScopedDecisions] = React.useState<DecisionRecord[]>([]);
  const [scopedIncidents, setScopedIncidents] = React.useState<IncidentRecord[]>([]);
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
      echoService.getKnowledgeGraph(currentUser, activeOrgId),
    ]).then(([projRes, decRes, incRes, graphRes]) => {
      if (!alive) return;
      setProjects(projRes.items);
      setScopedDecisions(decRes.items);
      setScopedIncidents(incRes.items);
      setGraphData({ nodes: graphRes.nodes, edges: graphRes.edges });
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser, decisions, incidents]);

  const deptComparison = React.useMemo(() => {
    return projects.map((p) => ({
      department: p.department.split(' ')[0],
      coveragePct: Math.round(p.knowledgeCoverage * 100),
      openIncidents: p.openIncidentsCount,
    }));
  }, [projects]);

  const validDecisionsPct =
    scopedDecisions.length > 0
      ? scopedDecisions.filter((d) => d.validity === 'valid').length / scopedDecisions.length
      : 0;

  const avgCoverage =
    projects.length > 0
      ? projects.reduce((acc, p) => acc + p.knowledgeCoverage, 0) / projects.length
      : 0;

  const recurringMatches = scopedIncidents.filter((i) => i.historicalMatchIds.length > 0).length;
  const orgAlerts = alerts.filter((a) => a.orgId === activeOrgId);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Organisational Intelligence"
        description={`Executive resilience posture, cross-project recurring patterns & decision outcomes · ${activeOrg.name}`}
        badge={<Badge variant="warning">DEMO ONLY</Badge>}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link to="/analytics">Power BI & Analytics</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/settings">AI Governance & Audit</Link>
            </Button>
          </>
        }
      />

      <SecurityBoundaryNotice
        scopeLabel={`${currentUser.role.toUpperCase()} policy-defined access · Tenant isolated to ${activeOrg.name}`}
      />

      {/* Executive KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Org Knowledge Coverage"
          value={formatPercent(avgCoverage)}
          tone="accent"
          trend="+11% QoQ"
          meta="Across authorised departments"
          icon={<Building className="h-4 w-4" />}
        />
        <KpiCard
          label="Recurring Incident Echoes"
          value={recurringMatches}
          tone={recurringMatches > 0 ? 'warning' : 'success'}
          meta="Caught early via Foresight Engine"
          icon={<Activity className="h-4 w-4" />}
        />
        <KpiCard
          label="Decision DNA Validity"
          value={formatPercent(validDecisionsPct)}
          tone="success"
          meta={`${scopedDecisions.length} tracked executive/eng decisions`}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <KpiCard
          label="Active Organisational Alerts"
          value={orgAlerts.length}
          tone="critical"
          meta={`${orgAlerts.filter((a) => a.severity === 'critical').length} critical severity`}
          icon={<ShieldAlert className="h-4 w-4" />}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#2563EB]" />
                Prevented Repeat Mistakes vs Recurring Incidents
              </CardTitle>
              <CardDescription>6-month trajectory of Foresight warnings acted upon before production impact</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={RISK_TREND_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="prevented"
                  name="Foresight Prevented"
                  stroke="#2563EB"
                  fill="#EFF6FF"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="recurring"
                  name="Recurring Incidents"
                  stroke="#DC2626"
                  fill="#FEF2F2"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#6366F1]" />
                Department Knowledge Coverage (%)
              </CardTitle>
              <CardDescription>Identifies documentation gaps driving on-call risk</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="department" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="coveragePct" name="Coverage %" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Knowledge Gaps & Org Graph */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>Top Organisational Knowledge Gaps & Decision Outcomes</CardTitle>
              <CardDescription>Cross-functional risks requiring executive sponsorship</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-[#E5E7EB] p-0">
            {projects.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div>
                  <p className="text-xs font-semibold text-[#111827]">
                    {p.name} ({p.department})
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
                    Coverage {formatPercent(p.knowledgeCoverage)} · {p.openIncidentsCount} active
                    incident(s)
                  </p>
                </div>
                <Badge
                  variant={
                    p.knowledgeCoverage < 0.75
                      ? 'critical'
                      : p.knowledgeCoverage < 0.85
                        ? 'warning'
                        : 'success'
                  }
                >
                  {p.knowledgeCoverage < 0.75 ? 'High Gap' : 'Monitored'}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="lg:col-span-6">
          <CompactGraphPreview
            nodes={graphData.nodes}
            edges={graphData.edges}
            title="Organisation-Wide Knowledge Topology"
            subtitle="Cross-department semantic links across projects, decisions, incidents, and HR findings"
          />
        </div>
      </div>
    </div>
  );
}
