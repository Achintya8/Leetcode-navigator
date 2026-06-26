import React from 'react';
import { IVisualizationConfig } from '@leetcode-navigator/shared-types';

interface ArrayVisualizerProps {
  config: IVisualizationConfig;
  currentStep: number;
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

export const ArrayVisualizer: React.FC<ArrayVisualizerProps> = ({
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

  const array: any[] = activeState.array || [];

  // Positions configurations
  const boxWidth = 56;
  const boxHeight = 56;
  const gap = 14;
  const startX = 50;
  const startY = 120;

  // Group pointers by index
  const pointersByIndex: Record<number, string[]> = {};
  pointers.forEach((ptr) => {
    if (ptr.position !== null && ptr.position !== undefined) {
      const index = Number(ptr.position);
      if (!isNaN(index)) {
        if (!pointersByIndex[index]) {
          pointersByIndex[index] = [];
        }
        pointersByIndex[index].push(ptr.name);
      }
    }
  });

  // Calculate sliding window coordinates (if window is defined in activeState or config)
  const windowStart = activeState.windowStart !== undefined ? Number(activeState.windowStart) : null;
  const windowEnd = activeState.windowEnd !== undefined ? Number(activeState.windowEnd) : null;

  return (
    <div className="w-full flex justify-center bg-zinc-50 border border-zinc-200 rounded-lg p-6 overflow-x-auto min-h-[300px]">
      <svg width={Math.max(800, array.length * (boxWidth + gap) + 100)} height="260" className="mx-auto">
        <defs>
          <marker
            id="array-ptr-arrow"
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

        {/* Draw Sliding Window Highlight */}
        {windowStart !== null && windowEnd !== null && windowStart <= windowEnd && windowStart < array.length && (
          <rect
            x={startX + windowStart * (boxWidth + gap) - 6}
            y={startY - 6}
            width={(windowEnd - windowStart + 1) * (boxWidth + gap) - gap + 12}
            height={boxHeight + 12}
            rx="8"
            fill="rgba(59, 130, 246, 0.08)"
            stroke="#3b82f6"
            strokeWidth="2"
            strokeDasharray="4 4"
            className="transition-all duration-300"
          />
        )}

        {/* Draw Array Boxes */}
        {array.map((value, index) => {
          const x = startX + index * (boxWidth + gap);
          const y = startY;

          // Check highlights
          const highlight = highlights.find((h) => Number(h.elementId) === index);
          const boxColor = highlight ? highlight.color : '#ffffff';
          const textColor = highlight ? '#ffffff' : '#18181b';
          const strokeColor = highlight ? 'transparent' : '#e4e4e7';

          return (
            <g key={`array-box-${index}`} className="transition-all duration-300">
              {/* Main element container */}
              <rect
                x={x}
                y={y}
                width={boxWidth}
                height={boxHeight}
                rx="6"
                fill={boxColor}
                stroke={strokeColor}
                strokeWidth="2"
                className="shadow-sm filter drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.05)]"
              />
              {/* Element value */}
              <text
                x={x + boxWidth / 2}
                y={y + boxHeight / 2 + 5}
                textAnchor="middle"
                fill={textColor}
                className="text-base font-bold font-mono"
              >
                {value}
              </text>
              {/* Element index label */}
              <text
                x={x + boxWidth / 2}
                y={y + boxHeight + 20}
                textAnchor="middle"
                fill="#71717a"
                className="text-xs font-semibold font-mono"
              >
                {index}
              </text>
            </g>
          );
        })}

        {/* Draw Pointers */}
        {Object.entries(pointersByIndex).map(([indexStr, ptrNames]) => {
          const index = Number(indexStr);
          const x = startX + index * (boxWidth + gap) + boxWidth / 2;

          return ptrNames.map((name, idx) => {
            // Stack pointers pointing to the same index
            const yOffset = 45 + idx * 30;
            const ptrY = startY - yOffset;

            let badgeColor = 'bg-zinc-950 text-white';
            if (name === 'i' || name === 'left') badgeColor = 'bg-blue-600 text-white';
            if (name === 'j' || name === 'right') badgeColor = 'bg-amber-600 text-white';
            if (name === 'k' || name === 'mid') badgeColor = 'bg-emerald-600 text-white';

            return (
              <g key={`array-ptr-${index}-${name}`} className="transition-all duration-300">
                {/* Vertical arrow pointing to the box */}
                <line
                  x1={x}
                  y1={ptrY + 12}
                  x2={x}
                  y2={startY - 6}
                  stroke="#27272a"
                  strokeWidth="1.5"
                  markerEnd="url(#array-ptr-arrow)"
                />
                {/* Pointer Label */}
                <foreignObject
                  x={x - 25}
                  y={ptrY - 14}
                  width="50"
                  height="26"
                >
                  <div className={`w-full h-full flex items-center justify-center text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm border border-black/10 ${badgeColor}`}>
                    {name}
                  </div>
                </foreignObject>
              </g>
            );
          });
        })}
      </svg>
    </div>
  );
};
