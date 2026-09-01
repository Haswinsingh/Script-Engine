import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const LogoIntroAnimation = ({ onComplete }) => {
  const [phase, setPhase] = useState(1); // 1: Dark, 2: Dot, 3: Trail, 4: Reveal, 5: Hold, 6: Transition
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Respect prefers-reduced-motion for accessibility
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const quickTimer = setTimeout(() => {
        setIsExiting(true);
        if (onComplete) onComplete();
      }, 400);
      return () => clearTimeout(quickTimer);
    }

    // Sequence Timers
    const t2 = setTimeout(() => setPhase(2), 400);  // 0.4s: Initial Particle
    const t3 = setTimeout(() => setPhase(3), 800);  // 0.8s: Energy Trail
    const t4 = setTimeout(() => setPhase(4), 1600); // 1.6s: Logo Formation
    const t5 = setTimeout(() => setPhase(5), 2300); // 2.3s: Logo Hold
    const t6 = setTimeout(() => {
      setPhase(6);
      setIsExiting(true);
      if (onComplete) onComplete();
    }, 2800); // 2.8s: Fade Out -> Trigger Auth Form

    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      clearTimeout(t6);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          className="auth-intro-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeInOut' } }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: '#05060A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            overflow: 'hidden',
            pointerEvents: 'none'
          }}
        >
          {/* Ambient Background Radial Glow */}
          <div
            className="auth-intro-ambient-glow"
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle at 50% 50%, rgba(0, 229, 255, 0.14) 0%, rgba(124, 58, 237, 0.12) 45%, transparent 70%)',
              pointerEvents: 'none'
            }}
          />

          {/* Phase 2: Initial Particle Dot */}
          {phase >= 2 && phase < 4 && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.4, 1], opacity: [0, 1, 0.8] }}
              transition={{ duration: 0.4 }}
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: '#00E5FF',
                boxShadow: '0 0 24px #00E5FF, 0 0 48px #3B82F6',
                position: 'absolute'
              }}
            />
          )}

          {/* Phase 3 & 4: Luminous Curved Energy Trail SVG */}
          {phase >= 3 && phase <= 5 && (
            <svg
              width="260"
              height="260"
              viewBox="0 0 200 200"
              style={{ position: 'absolute', overflow: 'visible' }}
            >
              <defs>
                <linearGradient id="authTrailGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00E5FF" />
                  <stop offset="35%" stopColor="#3B82F6" />
                  <stop offset="70%" stopColor="#7C3AED" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
                <filter id="authTrailGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Smooth S-Curve Energy Trail */}
              <motion.path
                d="M 100 30 C 140 30, 170 60, 140 95 C 110 130, 60 110, 60 145 C 60 170, 110 170, 150 140"
                fill="none"
                stroke="url(#authTrailGradient)"
                strokeWidth="5"
                strokeLinecap="round"
                filter="url(#authTrailGlow)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: phase >= 3 ? 1 : 0,
                  opacity: phase === 5 ? 0.35 : 1
                }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
              />
            </svg>
          )}

          {/* Phase 5: Rotating Energy Ring Underneath Logo */}
          {phase >= 4 && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.6, rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              style={{
                position: 'absolute',
                width: 220,
                height: 220,
                borderRadius: '50%',
                border: '1px solid rgba(0, 229, 255, 0.35)',
                boxShadow: '0 0 30px rgba(0, 229, 255, 0.25), inset 0 0 20px rgba(168, 85, 247, 0.2)'
              }}
            />
          )}

          {/* Phase 4 & 5: Official Script Engine PNG Logo Reveal */}
          {phase >= 4 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {/* Layered Radial Glow behind logo */}
              <div
                style={{
                  position: 'absolute',
                  inset: -30,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(0,229,255,0.35) 0%, rgba(168,85,247,0.22) 50%, transparent 75%)',
                  filter: 'blur(32px)',
                  pointerEvents: 'none'
                }}
              />

              <img
                src="/script-engine-logo.png"
                alt="Script Engine Official Logo"
                style={{
                  width: 140,
                  height: 140,
                  objectFit: 'contain',
                  position: 'relative',
                  zIndex: 2,
                  filter: 'drop-shadow(0 0 28px rgba(0, 229, 255, 0.65))'
                }}
                onError={(e) => {
                  e.target.src = '/src/assets/branding/script-engine-logo.png';
                }}
              />
            </motion.div>
          )}

          {/* Floating Particle Dots */}
          {phase >= 3 && (
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              {[...Array(20)].map((_, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: [0, 0.85, 0], y: -28 }}
                  transition={{
                    duration: 2 + Math.random() * 2,
                    repeat: Infinity,
                    delay: Math.random() * 1.5
                  }}
                  style={{
                    position: 'absolute',
                    top: `${20 + Math.random() * 60}%`,
                    left: `${20 + Math.random() * 60}%`,
                    width: 3,
                    height: 3,
                    borderRadius: '50%',
                    background: i % 2 === 0 ? '#00E5FF' : '#A855F7',
                    boxShadow: '0 0 8px currentColor'
                  }}
                />
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
