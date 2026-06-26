import React from 'react';
import { IVisualizationConfig } from '@leetcode-navigator/shared-types';

interface GenericVisualizerProps {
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

export const GenericVisualizer: React.FC<GenericVisualizerProps> = ({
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

  return (
    <div className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-6 min-h-[220px]">
      <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">Algorithm Variable State</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {Object.entries(activeState).map(([key, val]) => {
          // Check if this key is highlighted
          const isHighlighted = highlights.some((h) => String(h.elementId) === key);
          const valString = typeof val === 'object' ? JSON.stringify(val) : String(val);

          return (
            <div
              key={`generic-${key}`}
              className={`p-4 rounded-lg border transition-all duration-300 ${
                isHighlighted
                  ? 'bg-blue-50 border-blue-300 shadow-sm'
                  : 'bg-white border-zinc-200 shadow-sm'
              }`}
            >
              <div className="text-xs font-semibold text-zinc-500 font-mono mb-1">{key}</div>
              <div className={`text-base font-bold font-mono ${isHighlighted ? 'text-blue-700' : 'text-zinc-800'}`}>
                {valString}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
