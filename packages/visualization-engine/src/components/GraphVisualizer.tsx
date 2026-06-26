import React from 'react';
import { IVisualizationConfig } from '@leetcode-navigator/shared-types';

interface GraphVisualizerProps {
  config: IVisualizationConfig;
  currentStep: number;
}

interface GraphNode {
  id: string;
  val?: string | number;
  x?: number;
  y?: number;
}

interface GraphEdge {
  from: string;
  to: string;
  weight?: number | string;
  directed?: boolean;
}

const deepCopy = (val: any) => JSON.parse(JSON.stringify(val));

const setValueAtPath = (obj: any, path: string, value: any) => {
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    const isNextNumeric = !isNaN(Number(parts[i + 1]));
    if (current[part] === undefined) {
      current[part] = isNextNumeric ? [] : {};
    }
    current = current[part];
  }
  current[parts[parts.length - 1]] = value;
};

export const GraphVisualizer: React.FC<GraphVisualizerProps> = ({
  config,
  currentStep,
}) => {
  const getActiveState = () => {
    const state = deepCopy(config.initialState);
    for (let i = 0; i <= currentStep; i++) {
      const step = config.steps[i];
      if (step?.dataChanges) {
        for (const change of step.dataChanges) {
          setValueAtPath(state, change.path, change.newValue);
        }
      }
    }
    return state;
  };

  const activeState = getActiveState();
  const stepConfig = config.steps[currentStep] || {};
  const highlights = stepConfig.highlights || [];
  const pointers = stepConfig.pointers || [];

  const nodes: GraphNode[] = activeState.nodes || [];
  const edges: GraphEdge[] = activeState.edges || [];
  const structures: string[] = activeState.queue || activeState.stack || [];
  const isQueue = activeState.queue !== undefined;
  const distances: Record<string, number | string> = activeState.distances || {};

  // Compute node layouts
  const width = 450;
  const height = 280;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 100;
  const nodeRadius = 22;

  const positions: Record<string, { x: number; y: number }> = {};
  nodes.forEach((node, index) => {
    if (node.x !== undefined && node.y !== undefined) {
      positions[node.id] = { x: node.x, y: node.y };
    } else {
      const angle = (index / nodes.length) * 2 * Math.PI - Math.PI / 2;
      positions[node.id] = {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    }
  });

  // Check if an edge is highlighted
  const isEdgeHighlighted = (edge: GraphEdge) => {
    const highlight = highlights.find(
      (h) =>
        String(h.elementId) === `edge-${edge.from}-${edge.to}` ||
        String(h.elementId) === `edge-${edge.to}-${edge.from}`
    );
    return highlight ? highlight.color : null;
  };

  // Group pointers by node
  const pointersByNode: Record<string, string[]> = {};
  pointers.forEach((ptr) => {
    if (ptr.position !== null && ptr.position !== undefined) {
      const key = String(ptr.position);
      if (!pointersByNode[key]) {
        pointersByNode[key] = [];
      }
      pointersByNode[key].push(ptr.name);
    }
  });

  return (
    <div className="w-full flex flex-col lg:flex-row gap-6 bg-zinc-50 border border-zinc-200 rounded-lg p-6 min-h-[300px]">
      {/* Graph Visual Panel */}
      <div className="flex-1 overflow-x-auto">
        <svg width={width} height={height} className="mx-auto">
          <defs>
            <marker
              id="graph-arrow"
              viewBox="0 0 10 10"
              refX={nodeRadius + 6}
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#a1a1aa" />
            </marker>
            <marker
              id="graph-arrow-highlight"
              viewBox="0 0 10 10"
              refX={nodeRadius + 6}
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#3b82f6" />
            </marker>
          </defs>

          {/* Draw Edges */}
          {edges.map((edge, index) => {
            const fromPos = positions[edge.from];
            const toPos = positions[edge.to];
            if (!fromPos || !toPos) return null;

            const edgeHighlightColor = isEdgeHighlighted(edge);
            const strokeColor = edgeHighlightColor || '#d4d4d8';
            const strokeWidth = edgeHighlightColor ? '3.5' : '2';

            const midX = (fromPos.x + toPos.x) / 2;
            const midY = (fromPos.y + toPos.y) / 2;

            return (
              <g key={`edge-${index}`}>
                <line
                  x1={fromPos.x}
                  y1={fromPos.y}
                  x2={toPos.x}
                  y2={toPos.y}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  markerEnd={
                    edge.directed
                      ? edgeHighlightColor
                        ? 'url(#graph-arrow-highlight)'
                        : 'url(#graph-arrow)'
                      : undefined
                  }
                  className="transition-all duration-300"
                />
                {edge.weight !== undefined && (
                  <g className="transition-all duration-300">
                    <circle cx={midX} cy={midY - 2} r="9" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1" />
                    <text
                      x={midX}
                      y={midY + 1}
                      textAnchor="middle"
                      className="text-[9px] font-bold fill-zinc-500 font-mono"
                    >
                      {edge.weight}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Draw Nodes */}
          {nodes.map((node) => {
            const pos = positions[node.id];
            if (!pos) return null;

            const highlight = highlights.find((h) => String(h.elementId) === node.id);
            const boxColor = highlight ? highlight.color : '#ffffff';
            const textColor = highlight ? '#ffffff' : '#18181b';
            const strokeColor = highlight ? 'transparent' : '#e4e4e7';

            return (
              <g key={`graph-node-${node.id}`} className="transition-all duration-300">
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={nodeRadius}
                  fill={boxColor}
                  stroke={strokeColor}
                  strokeWidth="2"
                  className="shadow-sm"
                />
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fill={textColor}
                  className="text-xs font-bold font-mono"
                >
                  {node.val ?? node.id}
                </text>
              </g>
            );
          })}

          {/* Draw Pointers */}
          {Object.entries(pointersByNode).map(([nodeId, ptrNames]) => {
            const pos = positions[nodeId];
            if (!pos) return null;

            return ptrNames.map((name, idx) => {
              const yOffset = nodeRadius + 15 + idx * 24;
              return (
                <g key={`graph-ptr-${nodeId}-${name}`} className="transition-all duration-300">
                  <rect
                    x={pos.x - 22}
                    y={pos.y - yOffset}
                    width="44"
                    height="18"
                    rx="3"
                    fill="#3b82f6"
                    className="shadow-sm border border-blue-400"
                  />
                  <text
                    x={pos.x}
                    y={pos.y - yOffset + 12}
                    textAnchor="middle"
                    fill="#ffffff"
                    className="text-[9px] font-bold"
                  >
                    {name}
                  </text>
                </g>
              );
            });
          })}
        </svg>
      </div>

      {/* Auxiliary Trackers */}
      <div className="w-full lg:w-64 flex flex-col gap-4">
        {/* Queue/Stack State Panel */}
        <div className="flex flex-col border border-zinc-200 rounded-lg bg-white p-4 shadow-sm flex-1">
          <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
            {isQueue ? 'BFS Queue' : 'DFS Stack'}
          </h4>
          <div className="flex-1 flex gap-1.5 p-2 bg-zinc-50 border border-zinc-100 rounded min-h-[64px] overflow-x-auto items-center">
            {structures.length === 0 ? (
              <div className="w-full text-center text-xs text-zinc-400 italic">Empty</div>
            ) : (
              structures.map((item, index) => {
                const isBorderItem = isQueue ? index === 0 : index === structures.length - 1;
                return (
                  <div
                    key={`struct-${index}`}
                    className={`px-2.5 py-1 rounded text-xs font-mono font-bold border shrink-0 transition-all duration-300 ${
                      isBorderItem
                        ? 'bg-zinc-900 border-zinc-900 text-white'
                        : 'bg-white border-zinc-200 text-zinc-700'
                    }`}
                  >
                    {item}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Dijkstra Distance Tracker Panel */}
        {Object.keys(distances).length > 0 && (
          <div className="flex flex-col border border-zinc-200 rounded-lg bg-white p-4 shadow-sm">
            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Distances
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs max-h-[120px] overflow-y-auto font-mono">
              {Object.entries(distances).map(([nodeId, dist]) => (
                <div
                  key={`dist-${nodeId}`}
                  className="flex justify-between p-1.5 bg-zinc-50 border border-zinc-100 rounded"
                >
                  <span className="font-bold text-zinc-600">{nodeId}:</span>
                  <span className="font-semibold text-zinc-900">{dist === Infinity ? '∞' : dist}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
