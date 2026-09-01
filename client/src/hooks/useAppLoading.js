import { useState, useEffect } from 'react';

/**
 * Custom Hook: useAppLoading
 * Manages background application initialization (Auth, Configuration, Models, Database)
 * and exposes controls to drive the ScriptEngineIntro component.
 */
export const useAppLoading = (initialSimulatedDuration = 4500) => {
  const [isLoading, setIsLoading] = useState(true);
  const [loadingStep, setLoadingStep] = useState('Initializing Engine Core...');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 5;
      if (currentProgress <= 25) {
        setLoadingStep('Connecting to AI Neural Engine...');
      } else if (currentProgress <= 50) {
        setLoadingStep('Authenticating User & Screenplay Workspace...');
      } else if (currentProgress <= 75) {
        setLoadingStep('Loading Film Production Assets & Formatting...');
      } else if (currentProgress <= 95) {
        setLoadingStep('Finalizing Real-time Sync & Storage...');
      } else {
        setLoadingStep('Studio Ready!');
      }

      setProgress(Math.min(100, currentProgress));

      if (currentProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setIsLoading(false);
        }, 500);
      }
    }, initialSimulatedDuration / 20);

    return () => clearInterval(interval);
  }, [initialSimulatedDuration]);

  const toggleLoadingState = () => {
    setIsLoading((prev) => !prev);
  };

  const restartLoading = () => {
    setIsLoading(true);
    setProgress(0);
    setLoadingStep('Re-initializing Engine...');
    setTimeout(() => {
      setIsLoading(false);
    }, initialSimulatedDuration);
  };

  return {
    isLoading,
    loadingStep,
    progress,
    toggleLoadingState,
    restartLoading
  };
};
