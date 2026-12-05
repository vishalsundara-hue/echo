import * as React from 'react';
import type { GraphEdge, GraphNode, GraphNodeType, GraphRelationType } from '@/types/echo';

const NODE_COLORS: Record<GraphNodeType, string> = {
  project: '#2563EB',
  document: '#64748B',
  decision: '#6366F1',
  incident: '#DC2626',
  person: '#0F766E',
  technology: '#D97706',
  solution: '#16A34A',
};

const RELATION_COLORS: Record<GraphRelationType, string> = {
  CAUSED: '#DC2626',
  RESOLVED_BY: '#16A34A',
  DECIDED_IN: '#6366F1',
  RELATED_TO: '#2563EB',
  SUPERSEDES: '#D97706',
  AFFECTS: '#94A3B8',
  SUPPORTED_BY: '#0F766E',
};

export function KnowledgeGraph2D({
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedNodeId: string | null;
  onSelectNode: (node: GraphNode) => void;
}) {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const layout = React.useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    const width = 920;
    const height = 500;
    const cx = width / 2;
    const cy = height / 2;

    const projects = nodes.filter((n) => n.type === 'project');
    const others = nodes.filter((n) => n.type !== 'project');

    projects.forEach((p, idx) => {
      const angle = (idx / Math.max(1, projects.length)) * Math.PI * 2;
      map.set(p.id, {
        x: cx + Math.cos(angle) * (projects.length === 1 ? 0 : 120),
        y: cy + Math.sin(angle) * (projects.length === 1 ? 0 : 85),
      });
    });

    others.forEach((n, idx) => {
      const angle = (idx / Math.max(1, others.length)) * Math.PI * 2;
      const ring = idx % 2 === 0 ? 195 : 230;
      map.set(n.id, {
        x: cx + Math.cos(angle) * (ring + 115),
        y: cy + Math.sin(angle) * (ring - 25),
      });
    });

    return map;
  }, [nodes]);

  const activeId = hoveredId ?? selectedNodeId;

  return (
    <div className="h-[520px] w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F8FAFC]">
      <svg
        viewBox="0 0 920 500"
        className="h-full w-full"
        role="img"
        aria-label="2D Semantic Knowledge Graph"
      >
        {edges.map((edge) => {
          const s = layout.get(edge.source);
          const t = layout.get(edge.target);
          if (!s || !t) return null;
          const highlighted =
            !activeId || edge.source === activeId || edge.target === activeId;
          const midX = (s.x + t.x) / 2;
          const midY = (s.y + t.y) / 2;
          return (
            <g key={edge.id}>
              <line
                x1={s.x}
                y1={s.y}
                x2={t.x}
                y2={t.y}
                stroke={highlighted ? RELATION_COLORS[edge.relation] : '#CBD5E1'}
                strokeWidth={highlighted ? 1.75 : 1}
                strokeOpacity={highlighted ? 0.85 : 0.25}
              />
              {highlighted && activeId && (
                <text
                  x={midX}
                  y={midY - 3}
                  textAnchor="middle"
                  className="fill-[#475569] font-mono text-[8px] font-medium"
                >
                  {edge.relation}
                </text>
              )}
            </g>
          );
        })}

        {nodes.map((node) => {
          const pos = layout.get(node.id);
          if (!pos) return null;
          const color = NODE_COLORS[node.type];
          const isSelected = selectedNodeId === node.id;
          const isHovered = hoveredId === node.id;
          return (
            <g
              key={node.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              onClick={() => onSelectNode(node)}
              onMouseEnter={() => setHoveredId(node.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="cursor-pointer"
            >
              <circle
                r={node.type === 'project' ? 14 : isSelected || isHovered ? 12 : 9}
                fill="#FFFFFF"
                stroke={color}
                strokeWidth={isSelected ? 3.5 : 2}
              />
              <circle r={4.5} fill={color} />
              <text
                y={22}
                textAnchor="middle"
                className="fill-[#111827] text-[10px] font-medium"
              >
                {node.label.length > 24 ? `${node.label.slice(0, 22)}…` : node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
