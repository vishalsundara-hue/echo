import * as React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Network } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { GraphEdge, GraphNode, GraphNodeType } from '@/types/echo';

const NODE_COLORS: Record<GraphNodeType, string> = {
  project: '#2563EB',
  document: '#64748B',
  decision: '#6366F1',
  incident: '#DC2626',
  person: '#0F766E',
  technology: '#D97706',
  solution: '#16A34A',
};

export function CompactGraphPreview({
  nodes,
  edges,
  title = 'Knowledge Relationship Snapshot',
  subtitle = 'Interactive preview of authorised semantic links',
  fullGraphRoute = '/knowledge-graph',
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  title?: string;
  subtitle?: string;
  fullGraphRoute?: string;
}) {
  const previewNodes = React.useMemo(() => nodes.slice(0, 10), [nodes]);
  const previewIds = React.useMemo(() => new Set(previewNodes.map((n) => n.id)), [previewNodes]);
  const previewEdges = React.useMemo(
    () => edges.filter((e) => previewIds.has(e.source) && previewIds.has(e.target)),
    [edges, previewIds],
  );

  const positions = React.useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    const cx = 210;
    const cy = 115;
    const rx = 165;
    const ry = 82;
    previewNodes.forEach((node, idx) => {
      if (idx === 0) {
        map.set(node.id, { x: cx, y: cy });
        return;
      }
      const angle = ((idx - 1) / Math.max(1, previewNodes.length - 1)) * Math.PI * 2;
      map.set(node.id, {
        x: cx + Math.cos(angle) * rx,
        y: cy + Math.sin(angle) * ry,
      });
    });
    return map;
  }, [previewNodes]);

  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const hoveredNode = previewNodes.find((n) => n.id === hoveredId) ?? null;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="flex items-center gap-2">
            <Network className="h-4 w-4 text-[#2563EB]" />
            {title}
          </CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </div>
        <Link
          to={fullGraphRoute}
          className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#2563EB] hover:bg-[#EFF6FF]"
        >
          Open 3D Graph
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="pt-3">
        {previewNodes.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#64748B]">
            No authorised graph entities in the selected tenant scope.
          </p>
        ) : (
          <>
            <div className="overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F8FAFC]">
              <svg
                viewBox="0 0 420 230"
                className="h-52 w-full"
                role="img"
                aria-label={title}
              >
                {previewEdges.map((edge) => {
                  const s = positions.get(edge.source);
                  const t = positions.get(edge.target);
                  if (!s || !t) return null;
                  const active =
                    hoveredId === edge.source || hoveredId === edge.target;
                  return (
                    <line
                      key={edge.id}
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke={active ? '#2563EB' : '#CBD5E1'}
                      strokeWidth={active ? 1.8 : 1}
                      strokeOpacity={hoveredId && !active ? 0.3 : 0.85}
                    />
                  );
                })}
                {previewNodes.map((node) => {
                  const pos = positions.get(node.id);
                  if (!pos) return null;
                  const color = NODE_COLORS[node.type];
                  const active = hoveredId === node.id;
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      onMouseEnter={() => setHoveredId(node.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className="cursor-pointer"
                    >
                      <circle
                        r={active ? 11 : 8}
                        fill="#FFFFFF"
                        stroke={color}
                        strokeWidth={active ? 3 : 2}
                      />
                      <circle r={3.5} fill={color} />
                      <text
                        y={18}
                        textAnchor="middle"
                        className="fill-[#111827] text-[9px] font-medium"
                      >
                        {node.label.length > 20 ? `${node.label.slice(0, 18)}…` : node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <div className="mt-2.5 flex min-h-[24px] items-center justify-between gap-2 text-xs">
              {hoveredNode ? (
                <div className="flex items-center gap-2 truncate">
                  <Badge variant="accent">{hoveredNode.type}</Badge>
                  <span className="truncate font-medium text-[#111827]">{hoveredNode.label}</span>
                  <span className="hidden truncate text-[#64748B] sm:inline">
                    — {hoveredNode.summary}
                  </span>
                </div>
              ) : (
                <span className="text-[#64748B]">
                  Showing {previewNodes.length} nodes & {previewEdges.length} typed relations · Hover a node to inspect
                </span>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
