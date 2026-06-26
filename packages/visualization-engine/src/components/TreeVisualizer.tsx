import React from 'react';
import { IVisualizationConfig } from '@leetcode-navigator/shared-types';

interface TreeVisualizerProps {
  config: IVisualizationConfig;
  currentStep: number;
}

interface TreeNode {
  id: string;
  val: number | string;
  left: string | null;
  right: string | null;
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

export const TreeVisualizer: React.FC<TreeVisualizerProps> = ({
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

  const nodes: TreeNode[] = activeState.nodes || [];
  const rootId = activeState.rootId || (nodes[0]?.id);
  const stack: string[] = activeState.stack || [];

  // Build node mapping
  const nodesMap = nodes.reduce((acc, node) => {
    acc[node.id] = node;
    return acc;
  }, {} as Record<string, TreeNode>);

  // Compute layout coordinates recursively
  const width = 600;
  const height = 280;
  const nodeRadius = 20;
  const positions: Record<string, { x: number; y: number }> = {};

  const calculatePositions = (
    nodeId: string | null,
    x: number,
    y: number,
    hSpacing: number
  ) => {
    if (!nodeId || !nodesMap[nodeId]) return;
    positions[nodeId] = { x, y };

    const node = nodesMap[nodeId];
    // Recurse children with half horizontal spacing
    calculatePositions(node.left, x - hSpacing, y + 60, hSpacing / 2);
    calculatePositions(node.right, x + hSpacing, y + 60, hSpacing / 2);
  };

  // Start coordinate layout calculations
  calculatePositions(rootId, width / 2, 40, width / 4);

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
    <div className="w-full flex flex-col md:flex-row gap-6 bg-zinc-50 border border-zinc-200 rounded-lg p-6 min-h-[300px]">
      {/* Tree SVG Panel */}
      <div className="flex-1 overflow-x-auto">
        <svg width={width} height={height} className="mx-auto">
          {/* Draw Links between nodes */}
          {nodes.map((node) => {
            const parentPos = positions[node.id];
            if (!parentPos) return null;

            return (
              <React.Fragment key={`links-${node.id}`}>
                {node.left && positions[node.left] && (
                  <line
                    x1={parentPos.x}
                    y1={parentPos.y}
                    x2={positions[node.left].x}
                    y2={positions[node.left].y}
                    stroke="#d4d4d8"
                    strokeWidth="2"
                  />
                )}
                {node.right && positions[node.right] && (
                  <line
                    x1={parentPos.x}
                    y1={parentPos.y}
                    x2={positions[node.right].x}
                    y2={positions[node.right].y}
                    stroke="#d4d4d8"
                    strokeWidth="2"
                  />
                )}
              </React.Fragment>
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
              <g key={`tree-node-${node.id}`} className="transition-all duration-300">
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
                  {node.val}
                </text>
              </g>
            );
          })}

          {/* Draw Node Pointers */}
          {Object.entries(pointersByNode).map(([nodeId, ptrNames]) => {
            const pos = positions[nodeId];
            if (!pos) return null;

            return ptrNames.map((name, idx) => {
              const xOffset = nodeRadius + 14 + idx * 45;
              return (
                <g key={`tree-ptr-${nodeId}-${name}`} className="transition-all duration-300">
                  <rect
                    x={pos.x + xOffset - 20}
                    y={pos.y - 10}
                    width="40"
                    height="20"
                    rx="3"
                    fill="#3b82f6"
                    className="shadow-sm"
                  />
                  <text
                    x={pos.x + xOffset}
                    y={pos.y + 4}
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

      {/* Recursion Stack Panel */}
      <div className="w-full md:w-56 flex flex-col border border-zinc-200 rounded-lg bg-white p-4 shadow-sm">
        <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Recursion Stack</h4>
        <div className="flex-1 flex flex-col-reverse justify-end gap-1.5 min-h-[180px] overflow-y-auto bg-zinc-50 border border-zinc-100 rounded p-2">
          {stack.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-zinc-400 italic">
              Stack Empty
            </div>
          ) : (
            stack.map((frame, index) => {
              const isActive = index === stack.length - 1;
              return (
                <div
                  key={`stack-${index}-${frame}`}
                  className={`px-3 py-1.5 rounded text-xs font-mono border transition-all duration-300 ${
                    isActive
                      ? 'bg-zinc-900 border-zinc-900 text-white font-semibold scale-[1.02]'
                      : 'bg-white border-zinc-200 text-zinc-600'
                  }`}
                >
                  {frame}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
