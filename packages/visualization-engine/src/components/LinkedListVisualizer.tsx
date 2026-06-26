import React from 'react';
import { IVisualizationConfig, IVisualizationStep } from '@leetcode-navigator/shared-types';

interface LinkedListVisualizerProps {
  config: IVisualizationConfig;
  currentStep: number;
}

// Deep copy helper
const deepCopy = (val: any) => JSON.parse(JSON.stringify(val));

// Path helper for step changes
const setValueAtPath = (obj: any, path: string, value: any) => {
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    // Support array index or object property
    const isNextNumeric = !isNaN(Number(parts[i + 1]));
    if (current[part] === undefined) {
      current[part] = isNextNumeric ? [] : {};
    }
    current = current[part];
  }
  current[parts[parts.length - 1]] = value;
};

export const LinkedListVisualizer: React.FC<LinkedListVisualizerProps> = ({
  config,
  currentStep,
}) => {
  // Apply all changes up to currentStep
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

  // Nodes from state
  const nodes: Array<{ id: string; val: number | string; next: string | null }> = activeState.nodes || [];

  // Determine standard layout positions for nodes based on their original order (to keep them in place)
  const originalNodes: Array<{ id: string }> = config.initialState.nodes || [];
  const nodePositions = originalNodes.reduce((acc, node, index) => {
    acc[node.id] = {
      x: 100 + index * 160,
      y: 150,
    };
    return acc;
  }, {} as Record<string, { x: number; y: number }>);

  // Group pointers by node position to stack them neatly
  const pointersByNode: Record<string, string[]> = {};
  pointers.forEach((ptr) => {
    if (ptr.position !== null && ptr.position !== undefined) {
      const nodeKey = String(ptr.position);
      if (!pointersByNode[nodeKey]) {
        pointersByNode[nodeKey] = [];
      }
      pointersByNode[nodeKey].push(ptr.name);
    }
  });

  return (
    <div className="w-full flex justify-center bg-zinc-50 border border-zinc-200 rounded-lg p-6 overflow-x-auto min-h-[300px]">
      <svg width={Math.max(800, originalNodes.length * 160 + 100)} height="280" className="mx-auto">
        <defs>
          {/* Arrow markers for list links */}
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="28"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#71717a" />
          </marker>
          <marker
            id="arrow-rev"
            viewBox="0 0 10 10"
            refX="28"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
          </marker>
          {/* Arrow markers for pointers */}
          <marker
            id="ptr-arrow"
            viewBox="0 0 10 10"
            refX="10"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#27272a" />
          </marker>
        </defs>

        {/* Draw Links/Pointers between Nodes */}
        {nodes.map((node) => {
          if (!node.next || !nodePositions[node.id] || !nodePositions[node.next]) return null;
          const from = nodePositions[node.id];
          const to = nodePositions[node.next];

          // Determine direction and path type
          const isForward = to.x > from.x;
          const color = isForward ? '#71717a' : '#ef4444'; // Red for reverse pointers

          // If jumping across multiple nodes or backward, use curved line to prevent overlapping node bodies
          if (Math.abs(to.x - from.x) > 160 || !isForward) {
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const dr = Math.sqrt(dx * dx + dy * dy);
            // Bend the path slightly
            const sweep = isForward ? 1 : 0;
            return (
              <path
                key={`link-${node.id}-${node.next}`}
                d={`M ${from.x} ${from.y} A ${dr} ${dr} 0 0 ${sweep} ${to.x} ${to.y}`}
                fill="none"
                stroke={color}
                strokeWidth="2.5"
                markerEnd={isForward ? "url(#arrow)" : "url(#arrow-rev)"}
                className="transition-all duration-300"
              />
            );
          }

          // Direct horizontal straight link
          return (
            <line
              key={`link-${node.id}-${node.next}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={color}
              strokeWidth="2.5"
              markerEnd="url(#arrow)"
              className="transition-all duration-300"
            />
          );
        })}

        {/* Draw Nodes */}
        {nodes.map((node) => {
          const pos = nodePositions[node.id];
          if (!pos) return null;

          // Find if this node is highlighted in the current step
          const highlight = highlights.find((h) => String(h.elementId) === node.id);
          const nodeColor = highlight ? highlight.color : '#ffffff';
          const strokeColor = highlight ? 'transparent' : '#e4e4e7';

          return (
            <g key={`node-${node.id}`} className="transition-all duration-300">
              <circle
                cx={pos.x}
                cy={pos.y}
                r="24"
                fill={nodeColor}
                stroke={strokeColor}
                strokeWidth="3"
                className="shadow-sm filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
              />
              <text
                x={pos.x}
                y={pos.y + 5}
                textAnchor="middle"
                className={`text-sm font-bold ${highlight ? 'fill-white' : 'fill-zinc-800'}`}
              >
                {node.val}
              </text>
            </g>
          );
        })}

        {/* Null Node references at the end of chains */}
        {nodes.map((node) => {
          if (node.next === null && nodePositions[node.id]) {
            const pos = nodePositions[node.id];
            return (
              <g key={`null-${node.id}`} className="transition-all duration-300">
                <line
                  x1={pos.x + 24}
                  y1={pos.y}
                  x2={pos.x + 55}
                  y2={pos.y}
                  stroke="#a1a1aa"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <rect
                  x={pos.x + 55}
                  y={pos.y - 12}
                  width="40"
                  height="24"
                  rx="4"
                  fill="#f4f4f5"
                  stroke="#d4d4d8"
                  strokeWidth="1.5"
                />
                <text
                  x={pos.x + 75}
                  y={pos.y + 4}
                  textAnchor="middle"
                  className="text-xs font-mono font-semibold fill-zinc-500"
                >
                  null
                </text>
              </g>
            );
          }
          return null;
        })}

        {/* Draw Pointers */}
        {Object.entries(pointersByNode).map(([nodeId, ptrNames]) => {
          const pos = nodePositions[nodeId];
          if (!pos) return null;

          return ptrNames.map((name, idx) => {
            // Stack pointers vertically above the node
            const yOffset = 50 + idx * 32;
            const ptrX = pos.x;
            const ptrY = pos.y - yOffset;

            // Pick standard pointer colors
            let labelColor = 'bg-zinc-950 text-white';
            if (name === 'curr' || name === 'current') labelColor = 'bg-blue-600 text-white';
            if (name === 'prev' || name === 'previous') labelColor = 'bg-amber-600 text-white';
            if (name === 'next' || name === 'temp') labelColor = 'bg-emerald-600 text-white';

            return (
              <g key={`ptr-${nodeId}-${name}`} className="transition-all duration-300">
                {/* Pointer Arrow */}
                <line
                  x1={ptrX}
                  y1={ptrY + 14}
                  x2={ptrX}
                  y2={pos.y - 28}
                  stroke="#27272a"
                  strokeWidth="1.5"
                  markerEnd="url(#ptr-arrow)"
                />
                {/* Pointer Box (using foreignObject for rich text / rounded styles) */}
                <foreignObject
                  x={ptrX - 35}
                  y={ptrY - 14}
                  width="70"
                  height="28"
                >
                  <div className={`w-full h-full flex items-center justify-center text-xs font-semibold px-2 py-0.5 rounded shadow-sm border border-black/10 ${labelColor}`}>
                    {name}
                  </div>
                </foreignObject>
              </g>
            );
          });
        })}

        {/* Draw floating pointers (pointers that are null or not pointing to a node) */}
        {pointers
          .filter((p) => p.position === null || p.position === undefined || !nodePositions[p.position])
          .map((ptr, idx) => {
            const x = 50 + idx * 90;
            const y = 30;

            let labelColor = 'bg-zinc-950 text-white';
            if (ptr.name === 'curr' || ptr.name === 'current') labelColor = 'bg-blue-600/30 text-blue-800 border-blue-300';
            else if (ptr.name === 'prev' || ptr.name === 'previous') labelColor = 'bg-amber-600/30 text-amber-800 border-amber-300';
            else if (ptr.name === 'next' || ptr.name === 'temp') labelColor = 'bg-emerald-600/30 text-emerald-800 border-emerald-300';
            else labelColor = 'bg-zinc-100 text-zinc-600 border-zinc-300';

            return (
              <foreignObject
                key={`ptr-float-${ptr.name}`}
                x={x}
                y={y}
                width="80"
                height="28"
                className="transition-all duration-300"
              >
                <div className={`w-full h-full flex items-center justify-center text-[10px] font-semibold border rounded px-1.5 py-0.5 ${labelColor}`}>
                  {ptr.name}: null
                </div>
              </foreignObject>
            );
          })}
      </svg>
    </div>
  );
};
