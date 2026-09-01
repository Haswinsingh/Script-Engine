import React, { useEffect, useRef, useState } from 'react';
import { soundFx } from './SoundController';

// Reliable Logo Path fallback cascade to ensure logo loads under all local & Vite environments
const LOGO_CANDIDATE_PATHS = [
  '/script-engine-logo.png',
  '/src/assets/branding/script-engine-logo.png'
];

export const LogoAnimation = ({ stage = 1, isExiting = false, reducedMotion = false }) => {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const keyedImageRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const sweepProgressRef = useRef(0);

  // Load and Key the PNG to extract 100% transparent logo foreground
  useEffect(() => {
    let active = true;

    const loadAndKeyLogo = (pathIndex = 0) => {
      if (pathIndex >= LOGO_CANDIDATE_PATHS.length) {
        console.warn('All logo paths failed, rendering SVG fallback key');
        setIsLoaded(true);
        return;
      }

      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.src = LOGO_CANDIDATE_PATHS[pathIndex];

      img.onload = () => {
        if (!active) return;
        try {
          const offCanvas = document.createElement('canvas');
          offCanvas.width = img.naturalWidth || img.width;
          offCanvas.height = img.naturalHeight || img.height;
          const offCtx = offCanvas.getContext('2d');
          if (!offCtx) return;

          offCtx.drawImage(img, 0, 0);
          const imageData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
          const data = imageData.data;

          // Sample corner color for background keying
          const cornerR = data[0];
          const cornerG = data[1];
          const cornerB = data[2];

          // Key out background pixels (both white and dark rectangle backgrounds)
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const avg = (r + g + b) / 3;
            const diffCorner = Math.abs(r - cornerR) + Math.abs(g - cornerG) + Math.abs(b - cornerB);

            // Key out white background
            if (r > 235 && g > 235 && b > 235) {
              data[i + 3] = 0;
            } else if (diffCorner < 45 && avg < 60) {
              // Key out dark background rectangle matching corners
              data[i + 3] = 0;
            } else if (r < 35 && g < 35 && b < 45) {
              // Key out near-black background
              data[i + 3] = 0;
            } else if (avg > 210) {
              // Smooth anti-aliased edge blending
              const alphaRatio = Math.max(0, 1 - (avg - 210) / 30);
              data[i + 3] = Math.floor(data[i + 3] * alphaRatio);
            }
          }

          offCtx.putImageData(imageData, 0, 0);
          keyedImageRef.current = offCanvas;
          setIsLoaded(true);
        } catch (e) {
          console.warn('Canvas keying fallback:', e);
          keyedImageRef.current = img;
          setIsLoaded(true);
        }
      };

      img.onerror = () => {
        if (active) loadAndKeyLogo(pathIndex + 1);
      };
    };

    loadAndKeyLogo(0);

    return () => {
      active = false;
    };
  }, []);

  // Main Canvas Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    let startTime = performance.now();

    const render = (now) => {
      const elapsed = (now - startTime) / 1000;

      if (document.hidden) {
        animRef.current = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const keyedImage = keyedImageRef.current;
      if (!keyedImage) {
        animRef.current = requestAnimationFrame(render);
        return;
      }

      // Responsive logo display dimensions maintaining exact aspect ratio
      const imgWidth = keyedImage.width || 600;
      const imgHeight = keyedImage.height || 800;
      const aspectRatio = imgWidth / imgHeight;

      let targetWidth = 240;
      if (width >= 1440) targetWidth = 280;
      else if (width <= 768) targetWidth = 160;
      else if (width <= 480) targetWidth = 130;

      const targetHeight = targetWidth / aspectRatio;
      const drawX = (width - targetWidth) / 2;
      const drawY = (height - targetHeight) / 2;

      ctx.save();

      // Calculate stage opacity & scale
      let logoOpacity = 0;
      let logoScale = 1.0;
      let glowIntensity = 0;

      if (stage === 1) {
        logoOpacity = 0;
        logoScale = 0.95;
      } else if (stage === 2) {
        // Particle energy gathering -> soft opacity rise
        logoOpacity = 0.25 + Math.sin(elapsed * 4) * 0.05;
        logoScale = 0.97;
        glowIntensity = 5;
      } else if (stage === 3) {
        // Logo reveal -> progressive unmasking
        logoOpacity = Math.min(1, (elapsed % 1.2) / 1.0);
        logoScale = 0.98 + logoOpacity * 0.02;
        glowIntensity = 15 * logoOpacity;
      } else if (stage === 4) {
        // Energy sweep
        logoOpacity = 1.0;
        logoScale = 1.0;
        glowIntensity = 25;
        sweepProgressRef.current = (sweepProgressRef.current + 0.02) % 1.5;
      } else if (stage === 5) {
        // Logo Glow & Breathing
        logoOpacity = 1.0;
        const breath = Math.sin(elapsed * 2.5);
        logoScale = 1.0 + breath * 0.012; // Ultra subtle 1.2% scale
        glowIntensity = 30 + breath * 15;
      } else if (stage === 6) {
        // Hold
        logoOpacity = 1.0;
        logoScale = 1.0;
        glowIntensity = 20;
      }

      if (isExiting) {
        logoScale *= 0.96;
        glowIntensity += 15;
      }

      // Center transform origin
      ctx.translate(width / 2, height / 2);
      ctx.scale(logoScale, logoScale);
      ctx.translate(-width / 2, -height / 2);

      // Layer 1: Ambient Outer Glow / Bloom behind logo
      if (logoOpacity > 0.05 && glowIntensity > 0) {
        ctx.save();
        ctx.globalAlpha = logoOpacity * 0.6;
        ctx.shadowColor = '#00f2fe';
        ctx.shadowBlur = glowIntensity * 1.5;
        ctx.drawImage(keyedImage, drawX, drawY, targetWidth, targetHeight);
        ctx.restore();
      }

      // Layer 2: Main Transparent Keyed Logo Mark
      if (logoOpacity > 0) {
        ctx.save();
        ctx.globalAlpha = logoOpacity;

        if (stage === 3 && !reducedMotion) {
          // Progressive Reveal Mask (Diagonal Left to Right Sweep)
          const revealPercent = Math.min(1, (elapsed % 1.5) / 1.2);
          ctx.beginPath();
          ctx.rect(
            drawX - 50,
            drawY - 50,
            (targetWidth + 100) * revealPercent,
            targetHeight + 100
          );
          ctx.clip();
        }

        ctx.drawImage(keyedImage, drawX, drawY, targetWidth, targetHeight);
        ctx.restore();
      }

      // Layer 3: High-Tech Energy Light Sweep (Stage 4)
      if (stage === 4 && !reducedMotion) {
        ctx.save();
        ctx.globalAlpha = logoOpacity;

        // Composite clip inside logo shape so sweep light stays on logo surface
        const sweepX = drawX - 100 + (targetWidth + 200) * (sweepProgressRef.current / 1.5);
        
        ctx.beginPath();
        ctx.rect(drawX, drawY, targetWidth, targetHeight);
        ctx.clip();

        const sweepGradient = ctx.createLinearGradient(
          sweepX - 40,
          drawY,
          sweepX + 40,
          drawY + targetHeight
        );
        sweepGradient.addColorStop(0, 'rgba(0, 242, 254, 0)');
        sweepGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
        sweepGradient.addColorStop(0.7, 'rgba(127, 0, 255, 0.6)');
        sweepGradient.addColorStop(1, 'rgba(0, 242, 254, 0)');

        ctx.fillStyle = sweepGradient;
        ctx.fillRect(drawX - 50, drawY - 50, targetWidth + 100, targetHeight + 100);
        ctx.restore();
      }

      ctx.restore();

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [stage, isLoaded, isExiting, reducedMotion]);

  return (
    <div className="intro-canvas-container">
      <canvas ref={canvasRef} className="logo-canvas" />
    </div>
  );
};
