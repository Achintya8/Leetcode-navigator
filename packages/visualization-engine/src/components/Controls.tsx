import React from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

interface ControlsProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onReset: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  description: string;
}

export const Controls: React.FC<ControlsProps> = ({
  currentStep,
  totalSteps,
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  onReset,
  speed,
  onSpeedChange,
  description,
}) => {
  return (
    <div className="flex flex-col gap-4 p-4 bg-white border border-zinc-200 rounded-lg shadow-sm">
      {/* Step Description */}
      <div className="min-h-[50px] flex items-center justify-center bg-zinc-50 border border-zinc-100 rounded p-3 text-center">
        <p className="text-sm font-medium text-zinc-700">
          <span className="font-semibold text-zinc-900 mr-2">Step {currentStep + 1}/{totalSteps || 1}:</span>
          {description || 'No step description available.'}
        </p>
      </div>

      {/* Control Buttons and Speed Slider */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Playback Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors"
            title="Reset"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={onPrev}
            disabled={currentStep === 0}
            className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
            title="Previous Step"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={onPlayPause}
            className="p-3 bg-zinc-900 text-white hover:bg-zinc-800 rounded-full transition-colors flex items-center justify-center"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-white" />
            ) : (
              <Play className="w-5 h-5 fill-white ml-0.5" />
            )}
          </button>

          <button
            onClick={onNext}
            disabled={totalSteps === 0 || currentStep === totalSteps - 1}
            className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
            title="Next Step"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Speed Adjustment */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Speed:</span>
          <input
            type="range"
            min="0.25"
            max="2"
            step="0.25"
            value={speed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="w-24 h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-zinc-900"
          />
          <span className="text-sm font-semibold text-zinc-700 w-12 text-right">{speed.toFixed(2)}x</span>
        </div>
      </div>
    </div>
  );
};
