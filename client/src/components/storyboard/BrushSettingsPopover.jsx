import React, { useRef, useEffect } from 'react';
import {
  Pen, Pencil, Highlighter, Feather, Sparkles, Check,
  Sliders, Palette, Circle, Square
} from 'lucide-react';

const PRESET_SIZES = [1, 2, 4, 6, 10, 20, 30, 50];

const BRUSH_TYPES = [
  { id: 'pen', name: 'Pen', icon: Pen, defaultSize: 2, desc: 'Sharp, clean vector lines' },
  { id: 'pencil', name: 'Pencil', icon: Pencil, defaultSize: 2, desc: 'Fine sketch stroke' },
  { id: 'brush', name: 'Round Brush', icon: Circle, defaultSize: 8, desc: 'Smooth natural painting' },
  { id: 'marker', name: 'Marker', icon: Highlighter, defaultSize: 12, desc: 'Semi-opaque chisel' },
  { id: 'highlighter', name: 'Highlighter', icon: Highlighter, defaultSize: 18, desc: 'Translucent accent' },
  { id: 'calligraphy', name: 'Calligraphy', icon: Feather, defaultSize: 6, desc: 'Dynamic angled stroke' },
  { id: 'chalk', name: 'Chalk', icon: Sparkles, defaultSize: 8, desc: 'Textured rough edge' },
  { id: 'airbrush', name: 'Airbrush', icon: Sparkles, defaultSize: 24, desc: 'Soft stippled spray' }
];

export const BrushSettingsPopover = ({
  brushType = 'pencil',
  setBrushType = () => {},
  strokeWidth = 2,
  setStrokeWidth = () => {},
  strokeColor = '#000000',
  setStrokeColor = () => {},
  opacity = 1,
  setOpacity = () => {},
  hardness = 100,
  setHardness = () => {},
  smoothing = 50,
  setSmoothing = () => {},
  brushCap = 'round',
  setBrushCap = () => {},
  onClose = () => {}
}) => {
  const previewCanvasRef = useRef(null);

  // Render live stroke preview
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background grid/checkerboard for opacity visibility
    const isLightMode = document.documentElement.getAttribute('data-theme') === 'light' || document.documentElement.classList.contains('theme-light');
    ctx.fillStyle = isLightMode ? '#F1F5F9' : '#1E293B';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw preview stroke
    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, opacity));
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = Math.min(strokeWidth, 40);
    ctx.lineCap = brushCap === 'square' ? 'square' : 'round';
    ctx.lineJoin = 'round';

    if (brushType === 'highlighter') {
      ctx.globalAlpha = Math.min(opacity, 0.4);
      ctx.lineCap = 'square';
    } else if (brushType === 'marker') {
      ctx.globalAlpha = Math.min(opacity, 0.8);
      ctx.lineCap = 'square';
    } else if (brushType === 'chalk') {
      ctx.setLineDash([4, 4]);
    }

    // Soft / Hard edge blur
    if (hardness < 90) {
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = ((100 - hardness) / 100) * 8;
    }

    if (brushType === 'airbrush') {
      ctx.fillStyle = strokeColor;
      const centerY = canvas.height / 2;
      for (let x = 30; x <= canvas.width - 30; x += 3) {
        for (let i = 0; i < 6; i++) {
          const r = Math.random() * (strokeWidth / 2);
          const a = Math.random() * Math.PI * 2;
          ctx.fillRect(x + Math.cos(a) * r, centerY + Math.sin(a) * r, 1.5, 1.5);
        }
      }
    } else {
      ctx.beginPath();
      const centerY = canvas.height / 2;
      ctx.moveTo(25, centerY);
      ctx.bezierCurveTo(
        canvas.width * 0.35, centerY - 16,
        canvas.width * 0.65, centerY + 16,
        canvas.width - 25, centerY
      );
      ctx.stroke();
    }

    ctx.restore();
  }, [brushType, strokeWidth, strokeColor, opacity, hardness, smoothing, brushCap]);

  return (
    <div className="sb-brush-settings-popover animate-dropdown" onClick={(e) => e.stopPropagation()}>
      <div className="sb-brush-popover-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Sliders size={14} style={{ color: "var(--color-cyan, #0284C7)" }} />
          <span className="sb-brush-popover-title">BRUSH SETTINGS</span>
        </div>
      </div>

      {/* Live Brush Preview */}
      <div className="sb-brush-preview-container">
        <canvas
          ref={previewCanvasRef}
          width={260}
          height={48}
          className="sb-brush-preview-canvas"
        />
        <div className="sb-brush-preview-label">
          {brushType.toUpperCase()} • {strokeWidth}px • {Math.round(opacity * 100)}%
        </div>
      </div>

      {/* Brush Styles Grid */}
      <div className="sb-brush-types-grid">
        {BRUSH_TYPES.map((b) => {
          const Icon = b.icon;
          const isSelected = brushType === b.id;
          return (
            <button
              key={b.id}
              className={`sb-brush-type-card ${isSelected ? 'active' : ''}`}
              onClick={() => {
                setBrushType(b.id);
                setStrokeWidth(b.defaultSize);
              }}
              title={b.desc}
            >
              <Icon size={14} />
              <span className="sb-brush-type-name">{b.name}</span>
              {isSelected && <Check size={12} className="sb-brush-check" />}
            </button>
          );
        })}
      </div>

      {/* Size Slider & Direct Numeric Input */}
      <div className="sb-brush-control-row">
        <div className="sb-brush-control-header">
          <span className="sb-brush-control-label">Size</span>
          <div className="sb-numeric-input-wrapper">
            <input
              type="number"
              min="1"
              max="100"
              value={strokeWidth}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (!isNaN(val)) setStrokeWidth(Math.max(1, Math.min(100, val)));
              }}
              className="sb-brush-number-input"
            />
            <span className="sb-unit">px</span>
          </div>
        </div>
        <input
          type="range"
          min="1"
          max="100"
          value={strokeWidth}
          onChange={(e) => setStrokeWidth(Number(e.target.value))}
          className="sb-brush-slider"
        />

        {/* Preset Size Buttons */}
        <div className="sb-preset-sizes-row">
          {PRESET_SIZES.map((size) => (
            <button
              key={size}
              className={`sb-preset-size-chip ${strokeWidth === size ? 'active' : ''}`}
              onClick={() => setStrokeWidth(size)}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Opacity Slider */}
      <div className="sb-brush-control-row">
        <div className="sb-brush-control-header">
          <span className="sb-brush-control-label">Opacity</span>
          <span className="sb-brush-val-badge">{Math.round(opacity * 100)}%</span>
        </div>
        <input
          type="range"
          min="1"
          max="100"
          value={Math.round(opacity * 100)}
          onChange={(e) => setOpacity(Number(e.target.value) / 100)}
          className="sb-brush-slider"
        />
      </div>

      {/* Hardness & Smoothing */}
      <div className="sb-brush-dual-controls">
        <div className="sb-brush-control-col">
          <div className="sb-brush-control-header">
            <span className="sb-brush-control-label">Hardness</span>
            <span className="sb-brush-val-badge">{hardness}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={hardness}
            onChange={(e) => setHardness(Number(e.target.value))}
            className="sb-brush-slider"
          />
        </div>

        <div className="sb-brush-control-col">
          <div className="sb-brush-control-header">
            <span className="sb-brush-control-label">Smoothing</span>
            <span className="sb-brush-val-badge">{smoothing}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={smoothing}
            onChange={(e) => setSmoothing(Number(e.target.value))}
            className="sb-brush-slider"
          />
        </div>
      </div>

      {/* Brush Cap Style (Round vs Square) */}
      <div className="sb-brush-cap-row">
        <span className="sb-brush-control-label">Style</span>
        <div className="sb-brush-cap-toggle">
          <button
            className={`sb-cap-btn ${brushCap === 'round' ? 'active' : ''}`}
            onClick={() => setBrushCap('round')}
            title="Round brush tip"
          >
            <Circle size={12} />
            <span>Round</span>
          </button>
          <button
            className={`sb-cap-btn ${brushCap === 'square' ? 'active' : ''}`}
            onClick={() => setBrushCap('square')}
            title="Square/Chisel brush tip"
          >
            <Square size={12} />
            <span>Square</span>
          </button>
        </div>
      </div>
    </div>
  );
};

