import React, { useMemo, useState, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Handle,
  Position,
  NodeProps,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  FileSearch,
  MessageSquare,
  Globe,
  Tag,
  X,
  Info,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from 'lucide-react';
import { GraphData } from '../../types';
import { Card } from '../../components/ui/Card';

interface EvidenceGraphProps {
  data?: GraphData;
  className?: string;
}

// Custom Node Components
const CustomInvestigationNode = ({ data }: NodeProps) => {
  return (
    <div className="px-4 py-3 bg-brand-blue text-white rounded-xl shadow-lg border-2 border-brand-blue-dark max-w-[220px]">
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-white" />
      <div className="flex items-center gap-2 mb-1">
        <FileSearch size={16} className="shrink-0" />
        <span className="text-[10px] font-bold tracking-wider uppercase opacity-80">Investigation</span>
      </div>
      <div className="text-xs font-bold leading-tight line-clamp-2">{data.label as string}</div>
    </div>
  );
};

const CustomClaimNode = ({ data }: NodeProps) => {
  return (
    <div className="px-3.5 py-2.5 bg-purple-50 text-purple-950 rounded-xl shadow border-2 border-purple-400 max-w-[200px]">
      <Handle type="target" position={Position.Top} className="w-2 h-2 bg-purple-600" />
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-purple-600" />
      <div className="flex items-center gap-1.5 mb-1 text-purple-700">
        <MessageSquare size={13} className="shrink-0" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Claim</span>
      </div>
      <div className="text-xs font-semibold leading-tight line-clamp-2">{data.label as string}</div>
    </div>
  );
};

const CustomSourceNode = ({ data }: NodeProps) => {
  return (
    <div className="px-3 py-2 bg-emerald-50 text-emerald-950 rounded-lg shadow-sm border border-emerald-400 max-w-[190px]">
      <Handle type="target" position={Position.Top} className="w-2 h-2 bg-emerald-600" />
      <div className="flex items-center gap-1.5 mb-1 text-emerald-700">
        <Globe size={13} className="shrink-0" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Source</span>
      </div>
      <div className="text-xs font-medium leading-tight truncate">{data.label as string}</div>
    </div>
  );
};

const CustomEntityNode = ({ data }: NodeProps) => {
  return (
    <div className="px-3 py-2 bg-amber-50 text-amber-950 rounded-lg shadow-sm border border-amber-400 max-w-[180px]">
      <Handle type="target" position={Position.Top} className="w-2 h-2 bg-amber-600" />
      <div className="flex items-center gap-1.5 mb-1 text-amber-700">
        <Tag size={13} className="shrink-0" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Entity</span>
      </div>
      <div className="text-xs font-medium leading-tight truncate">{data.label as string}</div>
    </div>
  );
};

const nodeTypes = {
  investigation: CustomInvestigationNode,
  claim: CustomClaimNode,
  source: CustomSourceNode,
  entity: CustomEntityNode,
};

export const EvidenceGraph: React.FC<EvidenceGraphProps> = ({ data, className = '' }) => {
  const [selectedNode, setSelectedNode] = useState<{
    id: string;
    label: string;
    type: string;
    details?: any;
  } | null>(null);

  // Transform graph data into Flow nodes and edges with coordinates
  const { initialNodes, initialEdges } = useMemo(() => {
    if (!data || !data.nodes || data.nodes.length === 0) {
      return { initialNodes: [], initialEdges: [] };
    }

    const nodesList: Node[] = [];
    const edgesList: Edge[] = [];

    // Group nodes by type for automatic positioning layout
    const invNodes = data.nodes.filter((n) => n.type === 'investigation');
    const claimNodes = data.nodes.filter((n) => n.type === 'claim');
    const sourceNodes = data.nodes.filter((n) => n.type === 'source');
    const entityNodes = data.nodes.filter((n) => n.type === 'entity');

    // Layout Investigation nodes (Top row)
    invNodes.forEach((n, idx) => {
      nodesList.push({
        id: n.id,
        type: 'investigation',
        position: { x: 300 + idx * 260, y: 40 },
        data: { label: n.label, ...n.data },
      });
    });

    // Layout Claim nodes (Middle row)
    claimNodes.forEach((n, idx) => {
      const total = claimNodes.length;
      const startX = Math.max(50, 400 - (total * 220) / 2);
      nodesList.push({
        id: n.id,
        type: 'claim',
        position: { x: startX + idx * 230, y: 190 },
        data: { label: n.label, ...n.data },
      });
    });

    // Layout Source & Entity nodes (Bottom row)
    const bottomNodes = [...sourceNodes, ...entityNodes];
    bottomNodes.forEach((n, idx) => {
      const total = bottomNodes.length;
      const startX = Math.max(30, 400 - (total * 200) / 2);
      nodesList.push({
        id: n.id,
        type: n.type || 'source',
        position: { x: startX + idx * 210, y: 350 },
        data: { label: n.label, ...n.data },
      });
    });

    // Transform edges with styling based on relation type
    (data.edges || []).forEach((e, idx) => {
      let strokeColor = '#94A3B8';
      let strokeDasharray: string | undefined;

      switch (e.type) {
        case 'supports':
          strokeColor = '#16A34A';
          break;
        case 'contradicts':
          strokeColor = '#DC2626';
          break;
        case 'provides_context':
          strokeColor = '#3B82F6';
          strokeDasharray = '4 2';
          break;
        case 'mentions':
          strokeColor = '#F59E0B';
          strokeDasharray = '3 3';
          break;
      }

      edgesList.push({
        id: e.id || `edge-${idx}`,
        source: e.source,
        target: e.target,
        label: e.label,
        type: 'default',
        animated: e.type === 'supports' || e.type === 'contradicts',
        style: { stroke: strokeColor, strokeWidth: 2, strokeDasharray },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: strokeColor,
        },
      });
    });

    return { initialNodes: nodesList, initialEdges: edgesList };
  }, [data]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode({
      id: node.id,
      label: (node.data.label as string) || node.id,
      type: node.type || 'node',
      details: node.data,
    });
  }, []);

  if (!data || !data.nodes || data.nodes.length === 0) {
    return (
      <div className="h-[480px] flex flex-col items-center justify-center border border-dashed border-border rounded-xl bg-surface-secondary/50 text-text-secondary text-sm">
        <Info size={28} className="text-text-tertiary mb-2" />
        <p className="font-medium">No Evidence Graph Generated</p>
        <p className="text-xs text-text-tertiary mt-1">Graph links are formed when multiple claims and sources are cross-referenced.</p>
      </div>
    );
  }

  return (
    <div className={`relative h-[550px] w-full rounded-xl border border-border bg-surface overflow-hidden ${className}`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        fitView
      >
        <Background color="#CDD2DE" gap={18} size={1} />
        <Controls className="bg-surface border border-border shadow-md rounded-lg" />
        <MiniMap
          nodeStrokeWidth={3}
          zoomable
          pannable
          className="bg-surface/80 border border-border rounded-lg shadow-sm"
        />
      </ReactFlow>

      {/* Graph Legend Panel */}
      <div className="absolute top-4 left-4 bg-surface/95 backdrop-blur-sm border border-border rounded-lg p-3 shadow-card text-xs space-y-2 pointer-events-auto">
        <div className="font-bold text-text-primary text-[11px] uppercase tracking-wider mb-1">
          Graph Legend
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-blue" />
            <span>Investigation</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
            <span>Claim</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <span>Source</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Entity</span>
          </div>
        </div>
        <div className="pt-2 border-t border-border space-y-1 text-[10px] text-text-secondary">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-emerald-600" />
            <span>Supports</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-rose-600" />
            <span>Contradicts</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-blue-500 border-dashed" />
            <span>Context</span>
          </div>
        </div>
      </div>

      {/* Selected Node Details Drawer */}
      {selectedNode && (
        <Card className="absolute bottom-4 right-4 max-w-sm w-full p-4 shadow-panel border border-brand-blue/30 bg-surface z-20 animate-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-start justify-between pb-2 border-b border-border">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-blue">
                {selectedNode.type} Details
              </span>
              <h4 className="text-xs font-bold text-text-primary mt-0.5">{selectedNode.label}</h4>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="p-1 rounded text-text-tertiary hover:text-text-primary"
            >
              <X size={14} />
            </button>
          </div>
          <div className="mt-2 text-xs text-text-secondary space-y-1.5 max-h-36 overflow-y-auto">
            {Object.entries(selectedNode.details || {}).map(([key, value]) => {
              if (key === 'label') return null;
              return (
                <div key={key} className="flex justify-between gap-2">
                  <span className="text-text-tertiary capitalize">{key.replace('_', ' ')}:</span>
                  <span className="font-medium text-text-primary truncate max-w-[160px]">
                    {String(value)}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};
