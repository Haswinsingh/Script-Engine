import React, { useEffect, useRef } from 'react';

const COLOR_PALETTE = [
  '#00f2fe', // Cyan
  '#4facfe', // Electric Blue
  '#7f00ff', // Violet
  '#e100ff', // Purple
  '#ffffff'  // Soft highlight
];

export const ParticleField = ({ stage = 1, reducedMotion = false }) => {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const particlesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };

    window.addEventListener('resize', handleResize);

    const isMobile = width < 768;
    const particleCount = reducedMotion ? 25 : isMobile ? 50 : 120;

    const initParticles = () => {
      const centerX = width / 2;
      const centerY = height / 2;
      const particles = [];

      for (let i = 0; i < particleCount; i++) {
        // Spawn around outer rim or near logo depending on stage
        const angle = Math.random() * Math.PI * 2;
        const dist = 100 + Math.random() * Math.min(width, height) * 0.45;

        particles.push({
          x: centerX + Math.cos(angle) * dist,
          y: centerY + Math.sin(angle) * dist,
          baseX: centerX + Math.cos(angle) * dist,
          baseY: centerY + Math.sin(angle) * dist,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          radius: Math.random() * 2.5 + 0.8,
          color: COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)],
          alpha: Math.random() * 0.7 + 0.2,
          pulseSpeed: 0.02 + Math.random() * 0.03,
          pulsePhase: Math.random() * Math.PI * 2,
          orbitalSpeed: (Math.random() - 0.5) * 0.005
        });
      }
      particlesRef.current = particles;
    };

    initParticles();

    let lastTime = performance.now();

    const render = (now) => {
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Don't render if tab hidden to conserve CPU
      if (document.hidden) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const particles = particlesRef.current;

      particles.forEach((p) => {
        p.pulsePhase += p.pulseSpeed;
        const currentAlpha = Math.max(0.1, p.alpha + Math.sin(p.pulsePhase) * 0.2);

        if (reducedMotion) {
          // Subtle float only
          p.x += p.vx * 0.2;
          p.y += p.vy * 0.2;
        } else if (stage === 1) {
          // Darkness stage: slow drift
          p.x += p.vx * 0.5;
          p.y += p.vy * 0.5;
        } else if (stage === 2 || stage === 3) {
          // Energy gather stage: grav-pull towards logo
          const dx = centerX - p.x;
          const dy = centerY - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist > 30) {
            p.vx += (dx / dist) * 0.2;
            p.vy += (dy / dist) * 0.2;
            p.vx *= 0.94;
            p.vy *= 0.94;
          } else {
            // Spiral around center
            p.x = centerX + (Math.random() - 0.5) * 160;
            p.y = centerY + (Math.random() - 0.5) * 160;
          }
          p.x += p.vx;
          p.y += p.vy;
        } else if (stage === 4) {
          // Energy sweep stage: sweep particles laterally across canvas
          p.x += (centerX - p.x) * 0.02 + Math.cos(p.pulsePhase) * 1.5;
          p.y += (centerY - p.y) * 0.02 + Math.sin(p.pulsePhase) * 1.5;
        } else {
          // Stage 5 & 6 (Glow / Hold): Orbital halo around logo
          const angle = Math.atan2(p.y - centerY, p.x - centerX) + p.orbitalSpeed;
          const radius = Math.sqrt(Math.pow(p.x - centerX, 2) + Math.pow(p.y - centerY, 2));
          const targetRadius = 120 + Math.sin(p.pulsePhase) * 30;

          const newR = radius + (targetRadius - radius) * 0.05;
          p.x = centerX + Math.cos(angle) * newR;
          p.y = centerY + Math.sin(angle) * newR;
        }

        // Screen boundary wraparound
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Draw particle with glow
        ctx.save();
        ctx.globalAlpha = currentAlpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.radius * 4;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [stage, reducedMotion]);

  return <canvas ref={canvasRef} className="particle-canvas" />;
};
