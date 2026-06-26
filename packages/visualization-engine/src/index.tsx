import React, { useState, useEffect, useRef } from 'react';
import { IVisualizationConfig } from '@leetcode-navigator/shared-types';
import { Controls } from './components/Controls';
import { LinkedListVisualizer } from './components/LinkedListVisualizer';
import { ArrayVisualizer } from './components/ArrayVisualizer';
import { TreeVisualizer } from './components/TreeVisualizer';
import { GraphVisualizer } from './components/GraphVisualizer';
import { GenericVisualizer } from './components/GenericVisualizer';

export { Controls, LinkedListVisualizer, ArrayVisualizer, TreeVisualizer, GraphVisualizer, GenericVisualizer };

interface VisualizerProps {
  config: IVisualizationConfig;
}

export const Visualizer: React.FC<VisualizerProps> = ({ config }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const steps = config.steps || [];
  const totalSteps = steps.length;
  const activeStep = steps[currentStep] || { description: '', duration: 1000 };

  // Reset play step index if config changes
  useEffect(() => {
    setCurrentStep(0);
    setIsPlaying(false);
  }, [config]);

  // Handle Autoplay Interval
  useEffect(() => {
    if (isPlaying) {
      const duration = (activeStep.duration || 1000) / speed;
      timerRef.current = setTimeout(() => {
        if (currentStep < totalSteps - 1) {
          setCurrentStep((prev) => prev + 1);
        } else {
          setIsPlaying(false); // End of steps
        }
      }, duration);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isPlaying, currentStep, totalSteps, speed, activeStep.duration]);

  const handlePlayPause = () => {
    if (currentStep === totalSteps - 1 && !isPlaying) {
      // Loop back to start if playing from end
      setCurrentStep(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleNext = () => {
    setIsPlaying(false);
    if (currentStep < totalSteps - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setIsPlaying(false);
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(0);
  };

  // Render Visualizer body according to type
  const renderVisualizerContent = () => {
    switch (config.type) {
      case 'linked-list':
        return <LinkedListVisualizer config={config} currentStep={currentStep} />;
      case 'array':
        return <ArrayVisualizer config={config} currentStep={currentStep} />;
      case 'tree':
        return <TreeVisualizer config={config} currentStep={currentStep} />;
      case 'graph':
        return <GraphVisualizer config={config} currentStep={currentStep} />;
      default:
        return <GenericVisualizer config={config} currentStep={currentStep} />;
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Visual Canvas Area */}
      <div className="w-full relative">
        {renderVisualizerContent()}
      </div>

      {/* Control Overlay Panel */}
      <Controls
        currentStep={currentStep}
        totalSteps={totalSteps}
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onNext={handleNext}
        onPrev={handlePrev}
        onReset={handleReset}
        speed={speed}
        onSpeedChange={setSpeed}
        description={activeStep.description}
      />
    </div>
  );
};
