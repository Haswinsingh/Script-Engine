import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X, Play, Pause, ChevronLeft, ChevronRight, Maximize2, Minimize2,
  Film, Volume2, Clock, Sparkles
} from 'lucide-react';
import PremiumSelect from '../common/PremiumSelect';

export const StoryboardPreviewModal = ({
  isOpen = false,
  onClose = () => {},
  pages = [],
  activePageId = null,
  activeShotIndex = 0,
  aspectRatio = '16:9 Cinematic',
  projectTitle = 'Storyboard Animatic Preview'
}) => {
  // Flatten all shots across all pages for sequential cinematic playback
  const allShots = React.useMemo(() => {
    const list = [];
    pages.forEach((page, pIdx) => {
      const shots = page.shots || page.frames || [];
      shots.forEach((shot, sIdx) => {
        list.push({
          pageId: page.id,
          pageName: page.name || `Page ${pIdx + 1}`,
          pageIndex: pIdx,
          shotIndex: sIdx,
          shotId: shot.id,
          metadata: shot.metadata || {},
          elements: shot.elements || []
        });
      });
    });
    return list;
  }, [pages]);

  // Initial index based on current active shot
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [secondsPerShot, setSecondsPerShot] = useState(3);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // Sync starting index when opened
  useEffect(() => {
    if (isOpen && allShots.length > 0) {
      const foundIdx = allShots.findIndex(
        s => s.pageId === activePageId && s.shotIndex === activeShotIndex
      );
      setCurrentIndex(foundIdx >= 0 ? foundIdx : 0);
      setIsPlaying(false);
    }
  }, [isOpen, activePageId, activeShotIndex, allShots]);

  const currentShot = allShots[currentIndex] || null;

  // Aspect ratio dimensions
  const getDims = () => {
    switch (aspectRatio) {
      case '16:9 Cinematic': return { w: 1152, h: 648, ratio: '16 / 9' };
      case '16:9': return { w: 1280, h: 720, ratio: '16 / 9' };
      case '4:3': return { w: 1024, h: 768, ratio: '4 / 3' };
      case '1:1': return { w: 800, h: 800, ratio: '1 / 1' };
      case '9:16':
      case '9:16 Vertical': return { w: 720, h: 1280, ratio: '9 / 16' };
      default: return { w: 1152, h: 648, ratio: '16 / 9' };
    }
  };

  const { w: CANVAS_W, h: CANVAS_H, ratio: CSS_RATIO } = getDims();

  // Render current shot elements onto canvas
  useEffect(() => {
    if (!isOpen || !currentShot || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const elements = currentShot.elements || [];
    elements.forEach((el) => {
      ctx.save();
      ctx.globalAlpha = el.opacity !== undefined ? el.opacity : 1;

      if (el.strokeStyle === 'dashed') ctx.setLineDash([8, 6]);
      else if (el.strokeStyle === 'dotted') ctx.setLineDash([3, 4]);
      else ctx.setLineDash([]);

      ctx.strokeStyle = el.strokeColor || '#000000';
      ctx.fillStyle = el.fillColor === 'none' ? 'transparent' : (el.fillColor || 'transparent');
      ctx.lineWidth = el.strokeWidth || 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (el.rotation && el.x !== undefined && el.y !== undefined && el.width !== undefined && el.height !== undefined) {
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        ctx.translate(cx, cy);
        ctx.rotate((el.rotation * Math.PI) / 180);
        ctx.translate(-cx, -cy);
      }

      if (el.type === 'stroke') {
        if (el.points && el.points.length > 0) {
          ctx.beginPath();
          if (el.brushType === 'airbrush') {
            el.points.forEach(pt => {
              for (let i = 0; i < 8; i++) {
                const radius = Math.random() * (el.strokeWidth || 10);
                const angle = Math.random() * Math.PI * 2;
                ctx.fillStyle = el.strokeColor || '#000000';
                ctx.fillRect(pt.x + Math.cos(angle) * radius, pt.y + Math.sin(angle) * radius, 1.5, 1.5);
              }
            });
          } else {
            if (el.brushType === 'highlighter') ctx.globalAlpha = 0.35;
            ctx.moveTo(el.points[0].x, el.points[0].y);
            for (let i = 1; i < el.points.length - 1; i++) {
              const midX = (el.points[i].x + el.points[i + 1].x) / 2;
              const midY = (el.points[i].y + el.points[i + 1].y) / 2;
              ctx.quadraticCurveTo(el.points[i].x, el.points[i].y, midX, midY);
            }
            if (el.points.length > 1) {
              const last = el.points[el.points.length - 1];
              ctx.lineTo(last.x, last.y);
            }
            ctx.stroke();
          }
        }
      } else if (el.type === 'line') {
        ctx.beginPath();
        ctx.moveTo(el.x, el.y);
        ctx.lineTo(el.x + el.width, el.y + el.height);
        ctx.stroke();
      } else if (el.type === 'arrow') {
        const fromX = el.x;
        const fromY = el.y;
        const toX = el.x + el.width;
        const toY = el.y + el.height;
        const headLen = Math.max(12, (el.strokeWidth || 2) * 3);
        const angle = Math.atan2(toY - fromY, toX - fromX);

        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(toX, toY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(toX, toY);
        ctx.lineTo(toX - headLen * Math.cos(angle - Math.PI / 6), toY - headLen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(toX - headLen * Math.cos(angle + Math.PI / 6), toY - headLen * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fillStyle = el.strokeColor || '#000000';
        ctx.fill();
      } else if (el.type === 'rect') {
        if (el.fillColor && el.fillColor !== 'none') ctx.fillRect(el.x, el.y, el.width, el.height);
        ctx.strokeRect(el.x, el.y, el.width, el.height);
      } else if (el.type === 'rounded_rect') {
        const r = Math.min(16, Math.abs(el.width) / 4, Math.abs(el.height) / 4);
        ctx.beginPath();
        ctx.roundRect(el.x, el.y, el.width, el.height, r);
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      } else if (el.type === 'ellipse' || el.type === 'circle') {
        ctx.beginPath();
        const rx = Math.abs(el.width) / 2;
        const ry = Math.abs(el.height) / 2;
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        ctx.ellipse(cx, cy, Math.max(rx, 1), Math.max(ry, 1), 0, 0, Math.PI * 2);
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      } else if (el.type === 'triangle') {
        ctx.beginPath();
        ctx.moveTo(el.x + el.width / 2, el.y);
        ctx.lineTo(el.x + el.width, el.y + el.height);
        ctx.lineTo(el.x, el.y + el.height);
        ctx.closePath();
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      } else if (el.type === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(el.x + el.width / 2, el.y);
        ctx.lineTo(el.x + el.width, el.y + el.height / 2);
        ctx.lineTo(el.x + el.width / 2, el.y + el.height);
        ctx.lineTo(el.x, el.y + el.height / 2);
        ctx.closePath();
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      } else if (el.type === 'star') {
        ctx.beginPath();
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        const outerR = Math.min(el.width, el.height) / 2;
        const innerR = outerR * 0.45;
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const px = cx + r * Math.cos(a);
          const py = cy + r * Math.sin(a);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      } else if (el.type === 'text') {
        ctx.font = `${el.italic ? 'italic ' : ''}${el.bold ? 'bold ' : ''}${el.fontSize || 20}px ${el.fontFamily || 'Geist, sans-serif'}`;
        ctx.fillStyle = el.strokeColor || '#000000';
        ctx.textBaseline = 'top';
        ctx.textAlign = el.align || 'left';
        const lines = (el.text || 'Text').split('\n');
        const lineHeight = (el.fontSize || 20) * 1.25;
        lines.forEach((line, lIdx) => {
          ctx.fillText(line, el.x, el.y + lIdx * lineHeight);
        });
      } else if (el.type === 'image' && el.src) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, el.x, el.y, el.width, el.height);
        };
        img.src = el.src;
      }
      ctx.restore();
    });
  }, [isOpen, currentShot, CANVAS_W, CANVAS_H]);

  // Slideshow auto-advance
  useEffect(() => {
    if (!isPlaying || allShots.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % allShots.length);
    }, secondsPerShot * 1000);
    return () => clearInterval(interval);
  }, [isPlaying, allShots.length, secondsPerShot]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setCurrentIndex((prev) => (prev + 1) % allShots.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIndex((prev) => (prev - 1 + allShots.length) % allShots.length);
      } else if (e.key.toLowerCase() === 'f') {
        setIsFullscreen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, allShots.length, onClose]);

  if (!isOpen) return null;

  const meta = currentShot?.metadata || {};

  return (
    <div className={`sb-modal-backdrop sb-preview-backdrop ${isFullscreen ? 'fullscreen' : ''}`} onClick={onClose}>
      <div
        className="sb-preview-container"
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Cinematic Header */}
        <div className="sb-preview-header">
          <div className="sb-preview-brand">
            <Film size={18} className="sb-preview-icon" />
            <div>
              <span className="sb-preview-title">{projectTitle}</span>
              <span className="sb-preview-subtitle">
                {currentShot?.pageName} • Shot {currentIndex + 1} of {allShots.length || 1}
              </span>
            </div>
          </div>

          <div className="sb-preview-header-actions">
            <button
              className="sb-preview-header-btn"
              onClick={() => setIsFullscreen(prev => !prev)}
              title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen (F)'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button
              className="sb-preview-header-btn close"
              onClick={onClose}
              title="Close Preview (Esc)"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Cinematic Stage Area */}
        <div className="sb-preview-stage">
          <div
            className="sb-preview-canvas-wrapper"
            style={{ aspectRatio: CSS_RATIO }}
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="sb-preview-canvas"
            />

            {/* Subtle Shot Number HUD */}
            <div className="sb-preview-hud-shot">
              BOARD #{meta.shot || currentIndex + 1}
            </div>
          </div>
        </div>

        {/* Shot Info Lower Third */}
        <div className="sb-preview-info-panel">
          <div className="sb-preview-info-col">
            <span className="sb-preview-info-label">Action / Description</span>
            <p className="sb-preview-info-text">
              {meta.description || meta.action || 'No action description set for this shot.'}
            </p>
          </div>
          {meta.dialogue && (
            <div className="sb-preview-info-col">
              <span className="sb-preview-info-label">Dialogue</span>
              <p className="sb-preview-info-text italic">
                "{meta.dialogue}"
              </p>
            </div>
          )}
          {meta.camera && (
            <div className="sb-preview-info-col camera">
              <span className="sb-preview-info-label">Camera</span>
              <p className="sb-preview-info-text">
                {meta.camera}
              </p>
            </div>
          )}
        </div>

        {/* Bottom Playback Control Bar */}
        <div className="sb-preview-controls-bar">
          <div className="sb-preview-ctrl-left">
            <button
              className="sb-preview-ctrl-btn"
              onClick={() => setCurrentIndex((prev) => (prev - 1 + allShots.length) % allShots.length)}
              title="Previous Shot (Left Arrow)"
              disabled={allShots.length <= 1}
            >
              <ChevronLeft size={20} />
            </button>

            <button
              className={`sb-preview-play-btn ${isPlaying ? 'playing' : ''}`}
              onClick={() => setIsPlaying(prev => !prev)}
              title={isPlaying ? 'Pause Slideshow' : 'Play Animatic'}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: 2 }} />}
            </button>

            <button
              className="sb-preview-ctrl-btn"
              onClick={() => setCurrentIndex((prev) => (prev + 1) % allShots.length)}
              title="Next Shot (Right Arrow)"
              disabled={allShots.length <= 1}
            >
              <ChevronRight size={20} />
            </button>

            {/* Duration per shot selector */}
            <div className="sb-preview-duration-select" style={{ minWidth: '125px' }}>
              <PremiumSelect
                value={secondsPerShot}
                onChange={(val) => setSecondsPerShot(Number(val))}
                options={[
                  { value: 1, label: '1s / shot' },
                  { value: 2, label: '2s / shot' },
                  { value: 3, label: '3s / shot' },
                  { value: 5, label: '5s / shot' }
                ]}
                size="sm"
              />
            </div>
          </div>

          {/* Scrubber dots indicator */}
          <div className="sb-preview-scrubber">
            {allShots.map((s, idx) => (
              <button
                key={s.shotId || idx}
                className={`sb-preview-dot ${idx === currentIndex ? 'active' : ''}`}
                onClick={() => setCurrentIndex(idx)}
                title={`Jump to Shot ${idx + 1}`}
              />
            ))}
          </div>

          <div className="sb-preview-ctrl-right">
            <span className="sb-preview-counter">
              {currentIndex + 1} / {allShots.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
