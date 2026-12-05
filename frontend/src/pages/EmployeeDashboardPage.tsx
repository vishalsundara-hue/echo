import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bot,
  FileText,
  FolderKanban,
  GitBranch,
  Send,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  EmptyState,
  KpiCard,
  PageHeader,
  SecurityBoundaryNotice,
} from '@/components/ui/state-views';
import { CompactGraphPreview } from '@/components/knowledge/CompactGraphPreview';
import { useEcho } from '@/context/EchoContext';
import { echoService } from '@/services/echoService';
import { formatDate, formatPercent, formatRelativeTime } from '@/lib/utils';
import type { ChatMessage, GraphEdge, GraphNode, Project } from '@/types/echo';

export function EmployeeDashboardPage() {
  const {
    activeOrgId,
    activeOrg,
    activeRole,
    currentUser,
    documents,
    decisions,
    alerts,
    openCitationSource,
  } = useEcho();

  const [projects, setProjects] = React.useState<Project[]>([]);
  const [scopedDocs, setScopedDocs] = React.useState(documents);
  const [scopedDecisions, setScopedDecisions] = React.useState(decisions);
  const [scopedAlerts, setScopedAlerts] = React.useState(alerts);
  const [graphData, setGraphData] = React.useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({
    nodes: [],
    edges: [],
  });
  const [deniedSummary, setDeniedSummary] = React.useState(0);

  // Compact inline assistant state
  const [quickPrompt, setQuickPrompt] = React.useState('');
  const [quickReply, setQuickReply] = React.useState<ChatMessage | null>(null);
  const [asking, setAsking] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    Promise.all([
      echoService.getProjects(currentUser, activeOrgId),
      echoService.getDocuments(currentUser, activeOrgId, documents),
      echoService.getDecisions(currentUser, activeOrgId, decisions),
      echoService.getAlerts(currentUser, activeOrgId, alerts),
      echoService.getKnowledgeGraph(currentUser, activeOrgId),
    ]).then(([projRes, docRes, decRes, alertRes, graphRes]) => {
      if (!alive) return;
      // For Employee Workspace, emphasize assigned projects
      const assigned = projRes.items.filter((p) =>
        currentUser.assignedProjectIds.includes(p.id),
      );
      setProjects(assigned.length > 0 ? assigned : projRes.items);
      setScopedDocs(docRes.items);
      setScopedDecisions(decRes.items);
      setScopedAlerts(alertRes.items);
      setGraphData({ nodes: graphRes.nodes, edges: graphRes.edges });
      setDeniedSummary(docRes.deniedCount + decRes.deniedCount + alertRes.deniedCount);
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser, documents, decisions, alerts]);

  const handleQuickAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    setAsking(true);
    try {
      const reply = await echoService.queryAssistant({
        user: currentUser,
        orgId: activeOrgId,
        prompt: quickPrompt,
        docsStore: documents,
        decisionsStore: decisions,
        incidentsStore: [],
        history: [],
      });
      setQuickReply(reply);
    } finally {
      setAsking(false);
    }
  };

  const unreadCount = scopedAlerts.filter((a) => a.status === 'unread').length;

  return (
    <div className="space-y-5">
      <PageHeader
        title={activeRole === 'hr' ? 'HR Partner — Authorised Workspace' : 'My Workspace'}
        description={`Welcome back, ${currentUser.name} (${currentUser.department}) · Tenant: ${activeOrg.name}`}
        badge={<Badge variant="warning">DEMO ONLY</Badge>}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link to="/documents">Upload Knowledge</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/assistant">
                <Bot className="h-3.5 w-3.5" />
                Open AI Assistant
              </Link>
            </Button>
          </>
        }
      />

      <SecurityBoundaryNotice
        scopeLabel={`${currentUser.role.toUpperCase()} scope · ${deniedSummary} restricted item(s) filtered out before rendering`}
      />

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Assigned Projects"
          value={projects.length}
          meta="Authorised active workspaces"
          icon={<FolderKanban className="h-4 w-4" />}
        />
        <KpiCard
          label="Authorised Documents"
          value={scopedDocs.length}
          meta={`${scopedDocs.filter((d) => d.validity !== 'valid').length} flagged for decay/review`}
          icon={<FileText className="h-4 w-4" />}
        />
        <KpiCard
          label="Personal & Team Alerts"
          value={scopedAlerts.length}
          tone={unreadCount > 0 ? 'warning' : 'success'}
          meta={`${unreadCount} unread warning(s)`}
          icon={<Bell className="h-4 w-4" />}
        />
        <KpiCard
          label="Relevant Decisions"
          value={scopedDecisions.length}
          tone="accent"
          meta="Linked to your projects"
          icon={<GitBranch className="h-4 w-4" />}
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 7 cols */}
        <div className="space-y-5 lg:col-span-7">
          {/* Assigned Projects */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Assigned Projects</CardTitle>
                <CardDescription>Projects you have explicit RBAC read/write grants for</CardDescription>
              </div>
              <Link to="/projects" className="text-xs font-medium text-[#2563EB] hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-[#E5E7EB] p-0">
              {projects.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    title="No directly assigned projects"
                    description="Your role grants access to public internal policies and HR confidential records rather than engineering project repositories."
                  />
                </div>
              ) : (
                projects.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#64748B]">{p.code}</span>
                        <span className="truncate text-sm font-medium text-[#111827]">
                          {p.name}
                        </span>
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
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#64748B]">{p.description}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-medium text-[#111827]">
                        {formatPercent(p.knowledgeCoverage)} coverage
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {p.openIncidentsCount} open incidents
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Recent Documents & Knowledge Updates */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Recent Documents & Knowledge Updates</CardTitle>
                <CardDescription>Click any document to inspect verified sections and version history</CardDescription>
              </div>
              <Link to="/documents" className="text-xs font-medium text-[#2563EB] hover:underline">
                Manage docs
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-[#E5E7EB] p-0">
              {scopedDocs.slice(0, 5).map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => openCitationSource(doc.id)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-[#F8FAFC]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#111827]">{doc.title}</p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {doc.folderPath} · {doc.fileType} · Updated {formatDate(doc.updatedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge
                      variant={
                        doc.ingestionStatus === 'Published'
                          ? 'success'
                          : doc.ingestionStatus === 'Failed'
                            ? 'critical'
                            : 'warning'
                      }
                    >
                      {doc.ingestionStatus}
                    </Badge>
                    {doc.validity !== 'valid' && (
                      <Badge variant="warning">{doc.validity}</Badge>
                    )}
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Compact Personal Knowledge Graph */}
          <CompactGraphPreview
            nodes={graphData.nodes}
            edges={graphData.edges}
            title="Personal Knowledge Graph"
            subtitle="Authorised entities linked to your assigned projects and documents"
          />
        </div>

        {/* Right 5 cols */}
        <div className="space-y-5 lg:col-span-5">
          {/* Quick AI Assistant */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#2563EB]" />
                  Quick Organisational Q&A
                </CardTitle>
                <CardDescription>
                  Pre-filtered by your RBAC permissions before retrieval
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleQuickAsk} className="flex gap-2">
                <Input
                  value={quickPrompt}
                  onChange={(e) => setQuickPrompt(e.target.value)}
                  placeholder="Ask e.g. Why was Redis max_retries capped?"
                  aria-label="Quick AI organisational question"
                />
                <Button type="submit" size="sm" disabled={asking}>
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </form>
              {quickReply && (
                <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-xs">
                  <div className="mb-1.5 flex items-center justify-between">
                    <Badge variant={quickReply.insufficientEvidence ? 'warning' : 'accent'}>
                      Confidence {Math.round((quickReply.confidence ?? 0) * 100)}%
                    </Badge>
                    <Link
                      to="/assistant"
                      className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline"
                    >
                      Continue in Assistant <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <p className="whitespace-pre-line leading-relaxed text-[#334155]">
                    {quickReply.content}
                  </p>
                  {quickReply.citations && quickReply.citations.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {quickReply.citations.map((cit, i) => (
                        <button
                          key={cit.id}
                          type="button"
                          onClick={() => openCitationSource(cit.documentId, cit.sectionHeading)}
                          className="rounded border border-[#BFDBFE] bg-white px-2 py-0.5 text-[11px] font-medium text-[#2563EB] hover:bg-[#EFF6FF]"
                        >
                          [{i + 1}] {cit.documentTitle.slice(0, 28)}… (p.{cit.pageNumber})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Personal Alerts */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Personal & Project Alerts</CardTitle>
                <CardDescription>Evidence-backed foresight warnings in your scope</CardDescription>
              </div>
              <Link to="/alerts" className="text-xs font-medium text-[#2563EB] hover:underline">
                Alert centre
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-[#E5E7EB] p-0">
              {scopedAlerts.slice(0, 4).map((al) => (
                <div key={al.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={
                        al.severity === 'critical'
                          ? 'critical'
                          : al.severity === 'high'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {al.severity}
                    </Badge>
                    <span className="text-[11px] text-[#64748B]">
                      {formatRelativeTime(al.createdAt)} · {Math.round(al.confidence * 100)}% conf.
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#111827]">{al.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-[#64748B]">
                    {al.recommendedAction}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Decisions */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Recent Decision DNA</CardTitle>
                <CardDescription>Preserved rationale and current validity</CardDescription>
              </div>
              <Link to="/decisions" className="text-xs font-medium text-[#2563EB] hover:underline">
                All decisions
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-[#E5E7EB] p-0">
              {scopedDecisions.slice(0, 4).map((dec) => (
                <div key={dec.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#2563EB]">
                      {dec.code}
                    </span>
                    <Badge
                      variant={
                        dec.validity === 'valid'
                          ? 'success'
                          : dec.validity === 'needs_review'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {dec.validity.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#111827]">{dec.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
                    By {dec.decisionMaker} · {dec.date}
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
