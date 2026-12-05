import * as React from 'react';
import {
  Box,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  FolderKanban,
  Network,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tabs';
import {
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  SecurityBoundaryNotice,
} from '@/components/ui/state-views';
import { KnowledgeGraph2D } from '@/components/knowledge/KnowledgeGraph2D';
import { useEcho } from '@/context/EchoContext';
import { echoService } from '@/services/echoService';
import type {
  GraphEdge,
  GraphNode,
  GraphNodeType,
  KnowledgeDocument,
  Project,
} from '@/types/echo';

const KnowledgeGraph3D = React.lazy(
  () => import('@/components/knowledge/KnowledgeGraph3D'),
);

export function KnowledgeGraphPage() {
  const {
    activeOrgId,
    activeOrg,
    currentUser,
    documents,
    openCitationSource,
  } = useEcho();

  const [viewMode, setViewMode] = React.useState<'3d' | '2d' | 'hierarchy'>('3d');
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [scopedDocs, setScopedDocs] = React.useState<KnowledgeDocument[]>([]);
  const [allNodes, setAllNodes] = React.useState<GraphNode[]>([]);
  const [allEdges, setAllEdges] = React.useState<GraphEdge[]>([]);
  const [deniedNodes, setDeniedNodes] = React.useState(0);

  // Filters
  const [projectFilter, setProjectFilter] = React.useState<string>('all');
  const [typeFilter, setTypeFilter] = React.useState<string>('all');
  const [dateFrom, setDateFrom] = React.useState<string>('2023-01-01');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [selectedNode, setSelectedNode] = React.useState<GraphNode | null>(null);
  const [resetTrigger, setResetTrigger] = React.useState(0);

  // Hierarchy expanded state
  const [expandedKeys, setExpandedKeys] = React.useState<Set<string>>(
    () => new Set(['org', 'proj-checkout', 'proj-payments']),
  );

  React.useEffect(() => {
    let alive = true;
    Promise.all([
      echoService.getProjects(currentUser, activeOrgId),
      echoService.getDocuments(currentUser, activeOrgId, documents),
      echoService.getKnowledgeGraph(currentUser, activeOrgId),
    ]).then(([projRes, docRes, graphRes]) => {
      if (!alive) return;
      setProjects(projRes.items);
      setScopedDocs(docRes.items);
      setAllNodes(graphRes.nodes);
      setAllEdges(graphRes.edges);
      setDeniedNodes(graphRes.deniedNodeCount);
      setSelectedNode(graphRes.nodes[0] ?? null);
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser, documents]);

  const filteredNodes = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allNodes.filter((n) => {
      if (projectFilter !== 'all' && n.projectId !== projectFilter) return false;
      if (typeFilter !== 'all' && n.type !== typeFilter) return false;
      if (dateFrom && n.date < dateFrom) return false;
      if (q && !`${n.label} ${n.summary} ${n.type}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allNodes, projectFilter, typeFilter, dateFrom, searchQuery]);

  const filteredNodeIds = React.useMemo(
    () => new Set(filteredNodes.map((n) => n.id)),
    [filteredNodes],
  );

  const filteredEdges = React.useMemo(
    () =>
      allEdges.filter(
        (e) => filteredNodeIds.has(e.source) && filteredNodeIds.has(e.target),
      ),
    [allEdges, filteredNodeIds],
  );

  const connectedEdges = React.useMemo(() => {
    if (!selectedNode) return [];
    return filteredEdges.filter(
      (e) => e.source === selectedNode.id || e.target === selectedNode.id,
    );
  }, [selectedNode, filteredEdges]);

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  // Hierarchy builder: Organisation -> Project -> Folder -> Document -> Sections
  const hierarchyTree = React.useMemo(() => {
    return projects.map((proj) => {
      const projDocs = scopedDocs.filter((d) => d.projectId === proj.id);
      const folders = new Map<string, KnowledgeDocument[]>();
      for (const doc of projDocs) {
        const list = folders.get(doc.folderPath) ?? [];
        list.push(doc);
        folders.set(doc.folderPath, list);
      }
      return {
        project: proj,
        folders: Array.from(folders.entries()),
      };
    });
  }, [projects, scopedDocs]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Organisational Knowledge Map"
        description="Explore meaningful semantic relationships in 3D/2D and inspect the hierarchical corpus structure"
        actions={
          <Tabs
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: '3d', label: '3D Semantic Graph' },
              { value: '2d', label: '2D Graph' },
              { value: 'hierarchy', label: 'Hierarchy Tree' },
            ]}
          />
        }
      />

      <SecurityBoundaryNotice
        scopeLabel={`${currentUser.role.toUpperCase()} graph projection · ${deniedNodes} restricted node(s) omitted`}
      />

      {viewMode !== 'hierarchy' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {/* Filter Toolbar */}
            <Card>
              <CardContent className="flex flex-wrap items-center gap-2.5 p-3.5">
                <div className="relative min-w-[180px] flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search entities, incidents, ADRs..."
                    className="pl-8"
                    aria-label="Filter graph nodes"
                  />
                </div>
                <Select
                  aria-label="Filter by project"
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                >
                  <option value="all">All Projects</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </Select>
                <Select
                  aria-label="Filter by entity type"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="all">All Types</option>
                  {(
                    [
                      'project',
                      'document',
                      'decision',
                      'incident',
                      'person',
                      'technology',
                      'solution',
                    ] as GraphNodeType[]
                  ).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-36"
                  aria-label="Filter from date"
                />
                {viewMode === '3d' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setResetTrigger((n) => n + 1)}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Camera
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* 3D / 2D Graph Canvas */}
            {filteredNodes.length === 0 ? (
              <EmptyState
                title="No graph nodes match your filters"
                description="Broaden your date range, project filter, or entity search to restore semantic topology."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setProjectFilter('all');
                      setTypeFilter('all');
                      setDateFrom('2023-01-01');
                      setSearchQuery('');
                    }}
                  >
                    Reset Filters
                  </Button>
                }
              />
            ) : viewMode === '3d' ? (
              <React.Suspense fallback={<LoadingSkeleton rows={6} />}>
                <KnowledgeGraph3D
                  nodes={filteredNodes}
                  edges={filteredEdges}
                  selectedNodeId={selectedNode?.id ?? null}
                  onSelectNode={setSelectedNode}
                  resetTrigger={resetTrigger}
                />
              </React.Suspense>
            ) : (
              <KnowledgeGraph2D
                nodes={filteredNodes}
                edges={filteredEdges}
                selectedNodeId={selectedNode?.id ?? null}
                onSelectNode={setSelectedNode}
              />
            )}

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2.5 text-[11px] text-[#64748B]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold text-[#111827]">Entities:</span>
                <span>● Project</span>
                <span>● Incident</span>
                <span>● Decision</span>
                <span>● Solution</span>
                <span>● Document</span>
                <span>● Technology</span>
                <span>● Person</span>
              </div>
              <span className="font-mono">
                {filteredNodes.length} nodes · {filteredEdges.length} typed edges
              </span>
            </div>
          </div>

          {/* Right Evidence & Detail Panel */}
          <div className="lg:col-span-4">
            <Card className="h-full">
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Box className="h-4 w-4 text-[#2563EB]" />
                    Entity Evidence Panel
                  </CardTitle>
                  <CardDescription>Click any node in the graph to inspect provenance</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {!selectedNode ? (
                  <p className="text-xs text-[#64748B]">
                    Select a node to inspect typed relationships and source evidence.
                  </p>
                ) : (
                  <>
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="accent" className="capitalize">
                          {selectedNode.type}
                        </Badge>
                        <span className="font-mono text-[11px] text-[#64748B]">
                          {selectedNode.date}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-[#111827]">
                        {selectedNode.label}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                        {selectedNode.summary}
                      </p>
                    </div>

                    {selectedNode.sourceRef && selectedNode.sourceRef.startsWith('doc-') && (
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() => openCitationSource(selectedNode.sourceRef!)}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Open Source Document
                      </Button>
                    )}

                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                        Connected Relationships ({connectedEdges.length})
                      </h4>
                      <div className="space-y-2">
                        {connectedEdges.map((edge) => {
                          const otherId =
                            edge.source === selectedNode.id ? edge.target : edge.source;
                          const otherNode = allNodes.find((n) => n.id === otherId);
                          return (
                            <button
                              key={edge.id}
                              type="button"
                              onClick={() => otherNode && setSelectedNode(otherNode)}
                              className="w-full rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-2.5 text-left hover:bg-[#EFF6FF]/60"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[10px] font-semibold text-[#2563EB]">
                                  {edge.relation}
                                </span>
                                <span className="text-[10px] text-[#64748B]">
                                  weight {Math.round(edge.weight * 100)}%
                                </span>
                              </div>
                              <p className="mt-1 text-xs font-medium text-[#111827]">
                                {otherNode?.label ?? otherId}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#64748B]">
                                {edge.evidenceNote}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* Hierarchy Tree: Organisation -> Project -> Folder -> Document -> Sections */
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Network className="h-4 w-4 text-[#2563EB]" />
                Knowledge Hierarchy: Organisation → Project → Folder → Document → Sections
              </CardTitle>
              <CardDescription>
                Structured provenance tree filtered by your role permissions
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3">
              <button
                type="button"
                onClick={() => toggleExpand('org')}
                className="flex items-center gap-2 text-sm font-semibold text-[#111827]"
              >
                {expandedKeys.has('org') ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
                {activeOrg.name}
                <Badge variant="neutral" className="font-mono">
                  {activeOrg.domain}
                </Badge>
              </button>

              {expandedKeys.has('org') && (
                <div className="mt-2.5 space-y-2 border-l border-[#CBD5E1] pl-4">
                  {hierarchyTree.map(({ project, folders }) => {
                    const pOpen = expandedKeys.has(project.id);
                    return (
                      <div key={project.id} className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => toggleExpand(project.id)}
                          className="flex items-center gap-2 text-xs font-semibold text-[#111827]"
                        >
                          {pOpen ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                          <FolderKanban className="h-3.5 w-3.5 text-[#2563EB]" />
                          <span>{project.name}</span>
                          <span className="font-mono text-[11px] text-[#64748B]">
                            ({project.code})
                          </span>
                        </button>

                        {pOpen && (
                          <div className="space-y-1.5 border-l border-[#E2E8F0] pl-4">
                            {folders.length === 0 ? (
                              <p className="text-[11px] text-[#64748B]">
                                No documents in this project.
                              </p>
                            ) : (
                              folders.map(([folderPath, docs]) => {
                                const fKey = `${project.id}:${folderPath}`;
                                const fOpen = expandedKeys.has(fKey);
                                return (
                                  <div key={fKey} className="space-y-1">
                                    <button
                                      type="button"
                                      onClick={() => toggleExpand(fKey)}
                                      className="flex items-center gap-1.5 text-xs font-medium text-[#475569]"
                                    >
                                      {fOpen ? (
                                        <ChevronDown className="h-3 w-3" />
                                      ) : (
                                        <ChevronRight className="h-3 w-3" />
                                      )}
                                      <Folder className="h-3.5 w-3.5 text-[#D97706]" />
                                      <span className="font-mono">{folderPath}</span>
                                      <span className="text-[10px] text-[#64748B]">
                                        ({docs.length})
                                      </span>
                                    </button>
                                    {fOpen && (
                                      <div className="space-y-1.5 border-l border-[#E2E8F0] pl-4">
                                        {docs.map((doc) => (
                                          <div
                                            key={doc.id}
                                            className="rounded border border-[#E5E7EB] bg-white p-2.5 text-xs"
                                          >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                              <button
                                                type="button"
                                                onClick={() => openCitationSource(doc.id)}
                                                className="flex items-center gap-1.5 font-medium text-[#2563EB] hover:underline"
                                              >
                                                <FileText className="h-3.5 w-3.5" />
                                                {doc.title}
                                              </button>
                                              <div className="flex items-center gap-1.5">
                                                <Badge variant="neutral">{doc.fileType}</Badge>
                                                <Badge
                                                  variant={
                                                    doc.validity === 'valid' ? 'success' : 'warning'
                                                  }
                                                >
                                                  {doc.validity}
                                                </Badge>
                                              </div>
                                            </div>
                                            {doc.sections.length > 0 && (
                                              <ul className="mt-1.5 space-y-1 pl-5 text-[11px] text-[#64748B]">
                                                {doc.sections.map((sec) => (
                                                  <li key={sec.id}>
                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        openCitationSource(doc.id, sec.heading)
                                                      }
                                                      className="text-left hover:text-[#111827] hover:underline"
                                                    >
                                                      § {sec.heading} (p.{sec.pageNumber})
                                                    </button>
                                                  </li>
                                                ))}
                                              </ul>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
