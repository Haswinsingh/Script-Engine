import React, { useState, useEffect, useRef } from 'react';
import { ParticleField } from './ParticleField';
import { LogoAnimation } from './LogoAnimation';
import { soundFx } from './SoundController';
import { Volume2, VolumeX, RefreshCw, Zap, Eye, CheckCircle, Play } from 'lucide-react';
import './intro.css';

const STAGE_NAMES = [
  'Stage 1 — Atmospheric Darkness',
  'Stage 2 — Particle Energy Assembly',
  'Stage 3 — Physical Logo Construction',
  'Stage 4 — Energy Light Sweep',
  'Stage 5 — Ambient Glow & Breathing',
  'Stage 6 — Cinema Hold'
];

export const ScriptEngineIntro = ({
  isLoading = true,
  onIntroComplete,
  onToggleLoading,
  manualStageOverride = null
}) => {
  const [currentStage, setCurrentStage] = useState(1);
  const [isExiting, setIsExiting] = useState(false);
  const [shouldUnmount, setShouldUnmount] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const timerRef = useRef(null);

  // Check system prefers-reduced-motion
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mediaQuery.matches);
      const listener = (e) => setReducedMotion(e.matches);
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, []);

  // Timeline Stage Orchestration Loop
  useEffect(() => {
    if (manualStageOverride !== null) {
      setCurrentStage(manualStageOverride);
      return;
    }

    if (isExiting) return;

    let stageDurations = [600, 1200, 1200, 800, 800, 800];

    const runStageSequence = (stageIndex) => {
      setCurrentStage(stageIndex + 1);

      if (stageIndex === 3 && soundEnabled) {
        soundFx.playSweepSound();
      } else if (stageIndex === 4 && soundEnabled) {
        soundFx.playGlowPulse();
      }

      timerRef.current = setTimeout(() => {
        if (stageIndex < 5) {
          runStageSequence(stageIndex + 1);
        } else {
          // Reached Stage 6 (Hold)
          if (isLoading) {
            // Loop back seamlessly to Stage 2 (Particle Energy Assembly)
            runStageSequence(1);
          } else {
            // Trigger Cinematic Exit Sequence
            triggerExit();
          }
        }
      }, stageDurations[stageIndex]);
    };

    runStageSequence(0);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isLoading, isExiting, manualStageOverride, soundEnabled]);

  // Handle Transition when isLoading flips to false
  useEffect(() => {
    if (!isLoading && !isExiting && currentStage >= 5) {
      triggerExit();
    }
  }, [isLoading, currentStage, isExiting]);

  const triggerExit = () => {
    setIsExiting(true);

    // Smooth exit timing: 850ms transition
    setTimeout(() => {
      setShouldUnmount(true);
      if (onIntroComplete) onIntroComplete();
    }, 850);
  };

  const toggleSound = () => {
    const newState = soundFx.toggle();
    setSoundEnabled(newState);
  };

  if (shouldUnmount) return null;

  return (
    <div
      className={`script-engine-intro-root ${isExiting ? 'exiting' : ''}`}
      style={{
        opacity: isExiting ? 0 : 1,
        transform: isExiting ? 'scale(0.97)' : 'scale(1)',
        pointerEvents: isExiting ? 'none' : 'auto'
      }}
    >
      {/* Dark Ambient Background Atmosphere */}
      <div className="intro-bg-atmosphere" />
      <div className="intro-vignette" />

      {/* 60 FPS Canvas Particle Field */}
      <ParticleField stage={currentStage} reducedMotion={reducedMotion} />

      {/* Canvas Logo Animation Engine */}
      <LogoAnimation
        stage={currentStage}
        isExiting={isExiting}
        reducedMotion={reducedMotion}
      />

      {/* Brand Title Display */}
      <div className="intro-logo-wrapper">
        <div className={`intro-brand-title ${currentStage >= 3 ? 'visible' : ''}`}>
          <span className="brand-text-cyan">SCRIPT</span>
          <span className="brand-text-purple">ENGINE</span>
        </div>
      </div>

      {/* Top Right Control & Status Bar */}


      {/* Bottom HUD Stage Progress Bar */}
      <div className="intro-stage-hud">
        <div className="hud-stage-label">
          {STAGE_NAMES[currentStage - 1] || 'Script Engine AI'}
        </div>
        <div className="hud-progress-track">
          <div
            className="hud-progress-fill"
            style={{ width: `${(currentStage / 6) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
