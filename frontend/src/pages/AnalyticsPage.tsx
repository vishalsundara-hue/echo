import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, ExternalLink, Layers, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { KpiCard, PageHeader, SecurityBoundaryNotice } from '@/components/ui/state-views';
import { useEcho } from '@/context/EchoContext';
import { echoService } from '@/services/echoService';
import type { DecisionRecord, EchoAlert, IncidentRecord, Project } from '@/types/echo';

const INCIDENT_TREND = [
  { week: 'W44', incidents: 4, prevented: 2 },
  { week: 'W45', incidents: 3, prevented: 3 },
  { week: 'W46', incidents: 2, prevented: 4 },
  { week: 'W47', incidents: 2, prevented: 5 },
  { week: 'W48', incidents: 1, prevented: 6 },
  { week: 'W49', incidents: 2, prevented: 7 },
];

const PIE_COLORS = ['#2563EB', '#16A34A', '#D97706', '#DC2626', '#6366F1'];

export function AnalyticsPage() {
  const { activeOrgId, activeOrg, currentUser, decisions, incidents, alerts } = useEcho();

  const [projects, setProjects] = React.useState<Project[]>([]);
  const [scopedDecisions, setScopedDecisions] = React.useState<DecisionRecord[]>([]);
  const [scopedIncidents, setScopedIncidents] = React.useState<IncidentRecord[]>([]);
  const [scopedAlerts, setScopedAlerts] = React.useState<EchoAlert[]>([]);
  const [powerBiConnected, setPowerBiConnected] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    Promise.all([
      echoService.getProjects(currentUser, activeOrgId),
      echoService.getDecisions(currentUser, activeOrgId, decisions),
      echoService.getIncidents(currentUser, activeOrgId, incidents),
      echoService.getAlerts(currentUser, activeOrgId, alerts),
    ]).then(([projRes, decRes, incRes, alertRes]) => {
      if (!alive) return;
      setProjects(projRes.items);
      setScopedDecisions(decRes.items);
      setScopedIncidents(incRes.items);
      setScopedAlerts(alertRes.items);
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser, decisions, incidents, alerts]);

  const deptData = React.useMemo(
    () =>
      projects.map((p) => ({
        name: p.code,
        coverage: Math.round(p.knowledgeCoverage * 100),
        incidents: p.openIncidentsCount,
      })),
    [projects],
  );

  const alertOutcomes = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of scopedAlerts) {
      counts.set(a.status, (counts.get(a.status) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [scopedAlerts]);

  const decisionEffectiveness =
    scopedDecisions.length > 0
      ? Math.round(
          (scopedDecisions.filter((d) => d.validity === 'valid').length /
            scopedDecisions.length) *
            100,
        )
      : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Organisational Analytics & Power BI"
        description={`Project health, incident trends, decision effectiveness, alert outcomes, and reporting connectors · ${activeOrg.name}`}
      />

      <SecurityBoundaryNotice scopeLabel={`${currentUser.role.toUpperCase()} analytics projection`} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Projects Tracked" value={projects.length} meta="Authorised scope" />
        <KpiCard
          label="Decision Effectiveness"
          value={`${decisionEffectiveness}%`}
          tone="success"
          meta="Valid Decision DNA ratio"
        />
        <KpiCard
          label="Tracked Incidents"
          value={scopedIncidents.length}
          tone="warning"
          meta={`${scopedIncidents.filter((i) => i.historicalMatchIds.length > 0).length} matched historical`}
        />
        <KpiCard
          label="Alert Resolution Signal"
          value={scopedAlerts.length}
          tone="accent"
          meta="Deduplicated warnings"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>Incident Trend vs Prevented Warnings</CardTitle>
              <CardDescription>Weekly engineering signals caught by Foresight</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={INCIDENT_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="prevented"
                  name="Warnings Acted Upon"
                  stroke="#2563EB"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="incidents"
                  name="Production Incidents"
                  stroke="#DC2626"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <div>
              <CardTitle>Knowledge Coverage by Project (%)</CardTitle>
              <CardDescription>Highlights documentation gaps across departments</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="coverage" name="Knowledge Coverage %" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Alert Outcomes Distribution</CardTitle>
              <CardDescription>Tracks acknowledgement, resolution & dismissal balance</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={alertOutcomes}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {alertOutcomes.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Power BI Integration-Ready Area */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#D97706]" />
                Power BI Executive Reporting Connector
              </CardTitle>
              <CardDescription>
                Integration-ready reporting surface (Power BI handles management dashboards only; FastAPI + PostgreSQL remain the core AI & RBAC engine)
              </CardDescription>
            </div>
            <Badge variant="warning">INTEGRATION BOUNDARY</Badge>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#2563EB]" />
                  <span className="font-semibold text-[#111827]">
                    DirectQuery / Semantic Dataset Export (Tenant-Isolated)
                  </span>
                </div>
                <Badge variant={powerBiConnected ? 'success' : 'neutral'}>
                  {powerBiConnected ? 'Preview Token Ready (Demo)' : 'Awaiting Workspace ID'}
                </Badge>
              </div>
              <p className="mt-2 leading-relaxed text-[#475569]">
                Exports curated, permission-scoped aggregate metrics (`project_health_vw`,
                `incident_recurrence_vw`, `decision_outcomes_vw`) via Microsoft Entra ID service
                principal. Raw confidential documents and RAG embeddings never enter Power BI.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => setPowerBiConnected((v) => !v)}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {powerBiConnected ? 'Disconnect Demo Embed' : 'Simulate Power BI Embed Handshake'}
                </Button>
                <Button size="sm" variant="outline" disabled>
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Power BI Service (Requires Tenant Config)
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
