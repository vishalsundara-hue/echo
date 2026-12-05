import * as React from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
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

function computeDeterministicPositions(nodes: GraphNode[]): Map<string, [number, number, number]> {
  const positions = new Map<string, [number, number, number]>();
  const ringOrder: GraphNodeType[] = [
    'project',
    'incident',
    'decision',
    'solution',
    'document',
    'technology',
    'person',
  ];

  const grouped = new Map<GraphNodeType, GraphNode[]>();
  for (const t of ringOrder) grouped.set(t, []);
  for (const node of nodes) {
    const list = grouped.get(node.type) ?? [];
    list.push(node);
    grouped.set(node.type, list);
  }

  ringOrder.forEach((type, layerIdx) => {
    const list = grouped.get(type) ?? [];
    const y = (3 - layerIdx) * 1.35;
    const radius = type === 'project' ? 2.4 : 4.2 + (layerIdx % 2) * 1.1;
    list.forEach((node, idx) => {
      const angle = (idx / Math.max(1, list.length)) * Math.PI * 2 + layerIdx * 0.4;
      positions.set(node.id, [
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius,
      ]);
    });
  });

  return positions;
}

interface KnowledgeGraph3DProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedNodeId: string | null;
  onSelectNode: (node: GraphNode) => void;
  resetTrigger: number;
}

function GraphScene({
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
  resetTrigger,
}: KnowledgeGraph3DProps) {
  const controlsRef = React.useRef<React.ComponentRef<typeof OrbitControls> | null>(null);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const positions = React.useMemo(() => computeDeterministicPositions(nodes), [nodes]);

  React.useEffect(() => {
    if (resetTrigger > 0 && controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [resetTrigger]);

  const activeFocusId = hoveredId ?? selectedNodeId;
  const connectedIds = React.useMemo(() => {
    if (!activeFocusId) return new Set<string>();
    const set = new Set<string>([activeFocusId]);
    for (const edge of edges) {
      if (edge.source === activeFocusId) set.add(edge.target);
      if (edge.target === activeFocusId) set.add(edge.source);
    }
    return set;
  }, [activeFocusId, edges]);

  return (
    <>
      <color attach="background" args={['#F8FAFC']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[10, 14, 10]} intensity={0.65} />

      <gridHelper args={[20, 20, '#E2E8F0', '#F1F5F9']} position={[0, -5.2, 0]} />

      {/* Semantic Relationship Edges */}
      {edges.map((edge) => {
        const start = positions.get(edge.source);
        const end = positions.get(edge.target);
        if (!start || !end) return null;
        const highlighted =
          !activeFocusId ||
          edge.source === activeFocusId ||
          edge.target === activeFocusId;
        return (
          <Line
            key={edge.id}
            points={[start, end]}
            color={highlighted ? RELATION_COLORS[edge.relation] : '#CBD5E1'}
            lineWidth={highlighted ? 1.8 : 0.7}
            transparent
            opacity={highlighted ? 0.9 : 0.25}
          />
        );
      })}

      {/* Entity Nodes */}
      {nodes.map((node) => {
        const pos = positions.get(node.id);
        if (!pos) return null;
        const color = NODE_COLORS[node.type];
        const isSelected = selectedNodeId === node.id;
        const isHovered = hoveredId === node.id;
        const isDimmed = Boolean(activeFocusId && !connectedIds.has(node.id));
        const radius = node.type === 'project' ? 0.42 : isSelected || isHovered ? 0.36 : 0.28;

        return (
          <group key={node.id} position={pos}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectNode(node);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId(node.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredId(null);
                document.body.style.cursor = 'auto';
              }}
            >
              <sphereGeometry args={[radius, 24, 24]} />
              <meshStandardMaterial
                color={color}
                roughness={0.35}
                metalness={0.05}
                transparent
                opacity={isDimmed ? 0.28 : 1}
              />
            </mesh>

            {(isSelected || isHovered || node.type === 'project') && (
              <Html
                position={[0, radius + 0.28, 0]}
                center
                distanceFactor={12}
                style={{ pointerEvents: 'none' }}
              >
                <div className="whitespace-nowrap rounded border border-[#E5E7EB] bg-white/95 px-2 py-0.5 text-[11px] font-medium text-[#111827] shadow-xs">
                  {node.label}
                </div>
              </Html>
            )}
          </group>
        );
      })}

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        minDistance={4}
        maxDistance={26}
      />
    </>
  );
}

export default function KnowledgeGraph3D(props: KnowledgeGraph3DProps) {
  return (
    <div className="h-[520px] w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F8FAFC]">
      <Canvas camera={{ position: [0, 4.5, 13.5], fov: 46 }}>
        <GraphScene {...props} />
      </Canvas>
    </div>
  );
}
