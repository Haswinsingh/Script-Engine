import React, { useState, useRef, useEffect } from 'react';
import { BackToScriptEditor } from '../common/BackToScriptEditor';
import {
  MousePointer2, Crop, RotateCw, Image as ImageIcon,
  Pencil, Eraser, Pipette, Type, ZoomIn, ZoomOut,
  Brush, Sparkles, ChevronDown, Minus, ArrowRight,
  Square, Circle, Triangle, Hexagon, Star, Cloud,
  MessageSquare, MessageCircle, PenTool, Layers,
  Grid, Download, Settings, Undo, Redo, Copy, Check
} from 'lucide-react';

const PALETTE_SWATCHES = [
  '#000000', '#FFFFFF', '#64748B', '#EF4444', '#F97316', '#F59E0B',
  '#10B981', '#06B6D4', '#00E5FF', '#3B82F6', '#6366F1', '#A855F7',
  '#D946EF', '#EC4899', '#78350F', '#1E293B', '#334155', '#475569'
];

const SHAPES_LIST = [
  { id: 'line', name: 'Line', icon: Minus },
  { id: 'arrow', name: 'Arrow', icon: ArrowRight },
  { id: 'rect', name: 'Rectangle', icon: Square },
  { id: 'rounded_rect', name: 'Rounded Rect', icon: Square },
  { id: 'ellipse', name: 'Ellipse', icon: Circle },
  { id: 'triangle', name: 'Triangle', icon: Triangle },
  { id: 'polygon', name: 'Polygon', icon: Hexagon },
  { id: 'diamond', name: 'Diamond', icon: Hexagon },
  { id: 'hexagon', name: 'Hexagon', icon: Hexagon },
  { id: 'star', name: 'Star', icon: Star },
  { id: 'cloud', name: 'Cloud', icon: Cloud },
  { id: 'speech_bubble', name: 'Speech Bubble', icon: MessageSquare },
  { id: 'callout', name: 'Callout', icon: MessageCircle },
  { id: 'freeform', name: 'Freeform', icon: PenTool }
];

const BRUSH_PRESETS = [
  { id: 'pencil', name: 'Pencil', size: 2, icon: Pencil },
  { id: 'brush', name: 'Oil Brush', size: 6, icon: Brush },
  { id: 'calligraphy', name: 'Calligraphy', size: 4, icon: PenTool },
  { id: 'airbrush', name: 'Airbrush', size: 14, icon: Sparkles },
  { id: 'crayon', name: 'Crayon', size: 8, icon: Brush },
  { id: 'marker', name: 'Marker', size: 12, icon: Minus }
];

export const StoryboardToolbar = ({
  activeTool = 'pencil',
  setActiveTool = () => {},
  strokeColor = '#000000',
  setStrokeColor = () => {},
  fillColor = 'none',
  setFillColor = () => {},
  strokeWidth = 2,
  setStrokeWidth = () => {},
  strokeStyle = 'solid',
  setStrokeStyle = () => {},
  activeShape = 'rect',
  setActiveShape = () => {},
  aspectRatio = '16:9 Cinematic',
  setAspectRatio = () => {},
  canUndo = false,
  canRedo = false,
  onUndo = () => {},
  onRedo = () => {},
  onRotate = () => {},
  onCrop = () => {},
  onOpenImageUpload = () => {},
  onToggleLayers = () => {},
  isLayersOpen = false,
  onOpenOverview = () => {},
  onOpenExport = () => {},
  onOpenSettings = () => {},
  saveStatus = 'Saved'
}) => {
  const [activeColorTarget, setActiveColorTarget] = useState('stroke'); // 'stroke' (Color 1) | 'fill' (Color 2)
  const [openDropdown, setOpenDropdown] = useState(null); // 'brushes' | 'shapes' | 'ratio' | 'rotate' | null
  const toolbarRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = (name) => {
    setOpenDropdown(prev => prev === name ? null : name);
  };

  const handleSwatchClick = (colorHex) => {
    if (activeColorTarget === 'stroke') {
      setStrokeColor(colorHex);
    } else {
      setFillColor(colorHex);
    }
  };

  return (
    <header className="sb-toolbar" ref={toolbarRef}>
      {/* 0. BACK TO SCRIPT & HISTORY */}
      <div className="sb-toolbar-section">
        <BackToScriptEditor />
        <div className="sb-toolbar-divider" />
        <button
          className="sb-tool-btn sb-tooltip"
          data-tooltip="Undo (Ctrl + Z)"
          onClick={onUndo}
          disabled={!canUndo}
        >
          <Undo size={15} />
        </button>
        <button
          className="sb-tool-btn sb-tooltip"
          data-tooltip="Redo (Ctrl + Y)"
          onClick={onRedo}
          disabled={!canRedo}
        >
          <Redo size={15} />
        </button>
      </div>

      <div className="sb-toolbar-divider" />

      {/* 1. SELECTION & IMAGE SECTION */}
      <div className="sb-toolbar-section">
        <button
          className={`sb-tool-btn sb-tooltip ${activeTool === 'select' ? 'active' : ''}`}
          data-tooltip="Select Tool (V)"
          onClick={() => setActiveTool('select')}
        >
          <MousePointer2 size={16} />
        </button>

        <button
          className={`sb-tool-btn sb-tooltip ${activeTool === 'crop' ? 'active' : ''}`}
          data-tooltip="Crop Selection / Canvas"
          onClick={() => {
            setActiveTool('crop');
            onCrop();
          }}
        >
          <Crop size={16} />
        </button>

        {/* Rotate Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            className="sb-tool-btn sb-tooltip"
            data-tooltip="Rotate & Flip"
            onClick={() => toggleDropdown('rotate')}
          >
            <RotateCw size={15} />
            <ChevronDown size={11} />
          </button>

          {openDropdown === 'rotate' && (
            <div className="sb-popover-panel" style={{ minWidth: 150 }}>
              <div className="sb-popover-title">Rotate & Flip</div>
              <button
                className="sb-tool-btn"
                style={{ justifyContent: 'flex-start', width: '100%' }}
                onClick={() => { onRotate('90_cw'); setOpenDropdown(null); }}
              >
                Rotate 90° CW
              </button>
              <button
                className="sb-tool-btn"
                style={{ justifyContent: 'flex-start', width: '100%' }}
                onClick={() => { onRotate('90_ccw'); setOpenDropdown(null); }}
              >
                Rotate 90° CCW
              </button>
              <button
                className="sb-tool-btn"
                style={{ justifyContent: 'flex-start', width: '100%' }}
                onClick={() => { onRotate('180'); setOpenDropdown(null); }}
              >
                Rotate 180°
              </button>
              <button
                className="sb-tool-btn"
                style={{ justifyContent: 'flex-start', width: '100%' }}
                onClick={() => { onRotate('flip_h'); setOpenDropdown(null); }}
              >
                Flip Horizontal
              </button>
              <button
                className="sb-tool-btn"
                style={{ justifyContent: 'flex-start', width: '100%' }}
                onClick={() => { onRotate('flip_v'); setOpenDropdown(null); }}
              >
                Flip Vertical
              </button>
            </div>
          )}
        </div>

        <button
          className="sb-tool-btn sb-tooltip"
          data-tooltip="Import Image / Assets"
          onClick={onOpenImageUpload}
        >
          <ImageIcon size={16} />
        </button>
      </div>

      <div className="sb-toolbar-divider" />

      {/* 2. PRIMARY DRAWING TOOLS */}
      <div className="sb-toolbar-section">
        <button
          className={`sb-tool-btn sb-tooltip ${activeTool === 'pencil' ? 'active' : ''}`}
          data-tooltip="Pencil (P)"
          onClick={() => setActiveTool('pencil')}
        >
          <Pencil size={16} />
        </button>

        <button
          className={`sb-tool-btn sb-tooltip ${activeTool === 'eraser' ? 'active' : ''}`}
          data-tooltip="Eraser (E)"
          onClick={() => setActiveTool('eraser')}
        >
          <Eraser size={16} />
        </button>

        <button
          className={`sb-tool-btn sb-tooltip ${activeTool === 'eyedropper' ? 'active' : ''}`}
          data-tooltip="Eyedropper / Color Picker (I)"
          onClick={() => setActiveTool('eyedropper')}
        >
          <Pipette size={16} />
        </button>

        <button
          className={`sb-tool-btn sb-tooltip ${activeTool === 'text' ? 'active' : ''}`}
          data-tooltip="Text Tool (T)"
          onClick={() => setActiveTool('text')}
        >
          <Type size={16} />
        </button>

        <button
          className={`sb-tool-btn sb-tooltip ${activeTool === 'zoom' ? 'active' : ''}`}
          data-tooltip="Magnifier / Zoom Tool (Z)"
          onClick={() => setActiveTool('zoom')}
        >
          <ZoomIn size={16} />
        </button>
      </div>

      <div className="sb-toolbar-divider" />

      {/* 3. BRUSHES */}
      <div className="sb-toolbar-section" style={{ position: 'relative' }}>
        <button
          className={`sb-tool-btn sb-tooltip ${activeTool === 'brush' ? 'active' : ''}`}
          data-tooltip="Brushes & Stroke Presets (B)"
          onClick={() => toggleDropdown('brushes')}
        >
          <Brush size={16} />
          <span>Brushes</span>
          <ChevronDown size={11} />
        </button>

        {openDropdown === 'brushes' && (
          <div className="sb-popover-panel" style={{ width: 230 }}>
            <div className="sb-popover-title">Brush Style & Size</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
              {BRUSH_PRESETS.map((bp) => {
                const Icon = bp.icon;
                return (
                  <button
                    key={bp.id}
                    className={`sb-shape-item-btn ${activeTool === bp.id ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTool('brush');
                      setStrokeWidth(bp.size);
                      setOpenDropdown(null);
                    }}
                  >
                    <Icon size={16} />
                    <span>{bp.name}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: 8 }}>
              <div className="sb-popover-title">Stroke Width ({strokeWidth}px)</div>
              <input
                type="range"
                min="1"
                max="32"
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#00E5FF' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#64748B' }}>
                <span>1px</span>
                <span>8px</span>
                <span>16px</span>
                <span>32px</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="sb-toolbar-divider" />

      {/* 4. SHAPES */}
      <div className="sb-toolbar-section" style={{ position: 'relative' }}>
        <button
          className={`sb-tool-btn sb-tooltip ${activeTool === 'shape' ? 'active' : ''}`}
          data-tooltip="Shape Library"
          onClick={() => toggleDropdown('shapes')}
        >
          <Square size={16} />
          <span>Shapes</span>
          <ChevronDown size={11} />
        </button>

        {openDropdown === 'shapes' && (
          <div className="sb-popover-panel" style={{ width: 260 }}>
            <div className="sb-popover-title">Shape Library</div>
            <div className="sb-shapes-grid">
              {SHAPES_LIST.map((shape) => {
                const ShapeIcon = shape.icon;
                const isCurrent = activeTool === 'shape' && activeShape === shape.id;
                return (
                  <button
                    key={shape.id}
                    className={`sb-shape-item-btn ${isCurrent ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTool('shape');
                      setActiveShape(shape.id);
                      setOpenDropdown(null);
                    }}
                    title={shape.name}
                  >
                    <ShapeIcon size={15} />
                    <span>{shape.name}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: 6, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 8 }}>
              <div className="sb-popover-title">Stroke Outline Style</div>
              <div style={{ display: 'flex', gap: 4 }}>
                {['solid', 'dashed', 'dotted'].map(st => (
                  <button
                    key={st}
                    className={`sb-tool-btn ${strokeStyle === st ? 'active' : ''}`}
                    style={{ flex: 1, textTransform: 'capitalize', fontSize: '0.7rem' }}
                    onClick={() => setStrokeStyle(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="sb-toolbar-divider" />

      {/* 5. COLORS (Color 1 / Color 2 + Swatches Matrix) */}
      <div className="sb-toolbar-section sb-colors-cluster">
        <div className="sb-color-boxes">
          <div
            className={`sb-color-box ${activeColorTarget === 'stroke' ? 'active' : ''}`}
            onClick={() => setActiveColorTarget('stroke')}
            title="Color 1: Foreground / Stroke"
          >
            <div className="sb-color-preview" style={{ background: strokeColor }} />
            <span>Color 1</span>
          </div>

          <div
            className={`sb-color-box ${activeColorTarget === 'fill' ? 'active' : ''}`}
            onClick={() => setActiveColorTarget('fill')}
            title="Color 2: Background / Fill"
          >
            <div
              className="sb-color-preview"
              style={{ background: fillColor === 'none' ? 'transparent' : fillColor, position: 'relative' }}
            >
              {fillColor === 'none' && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(45deg, transparent 45%, #EF4444 45%, #EF4444 55%, transparent 55%)' }} />
              )}
            </div>
            <span>Color 2</span>
          </div>
        </div>

        {/* 18 Palette Swatches */}
        <div className="sb-swatches-matrix">
          {PALETTE_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              className="sb-swatch-btn"
              style={{ background: swatch }}
              onClick={() => handleSwatchClick(swatch)}
              title={swatch}
            />
          ))}
        </div>

        {/* Custom Color Picker input */}
        <div className="sb-tooltip" data-tooltip="Custom Color Picker">
          <input
            type="color"
            value={activeColorTarget === 'stroke' ? strokeColor : (fillColor === 'none' ? '#FFFFFF' : fillColor)}
            onChange={(e) => handleSwatchClick(e.target.value)}
            style={{ width: 22, height: 22, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}
          />
        </div>

        {activeColorTarget === 'fill' && (
          <button
            className={`sb-tool-btn ${fillColor === 'none' ? 'active' : ''}`}
            style={{ fontSize: '0.68rem', padding: '0 4px', height: 24 }}
            onClick={() => setFillColor('none')}
            title="No Fill"
          >
            None
          </button>
        )}
      </div>

      <div className="sb-toolbar-divider" />

      {/* 6. LAYERS BUTTON */}
      <div className="sb-toolbar-section">
        <button
          className={`sb-tool-btn sb-tooltip ${isLayersOpen ? 'active' : ''}`}
          data-tooltip="Layers Panel (L)"
          onClick={onToggleLayers}
        >
          <Layers size={16} />
          <span>Layers</span>
        </button>
      </div>

      <div className="sb-toolbar-divider" />

      {/* 7. RIGHT-SIDE PROJECT & EXPORT CONTROLS */}
      <div className="sb-toolbar-section">
        {/* Aspect Ratio Selector */}
        <div style={{ position: 'relative' }}>
          <button
            className="sb-tool-btn sb-tooltip"
            data-tooltip="Canvas Aspect Ratio"
            onClick={() => toggleDropdown('ratio')}
          >
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#00E5FF' }}>{aspectRatio}</span>
            <ChevronDown size={11} />
          </button>

          {openDropdown === 'ratio' && (
            <div className="sb-popover-panel" style={{ minWidth: 150 }}>
              <div className="sb-popover-title">Aspect Ratio</div>
              {[
                { id: '16:9 Cinematic', label: '16:9 Cinematic' },
                { id: '16:9', label: '16:9 Standard' },
                { id: '4:3', label: '4:3 Classic' },
                { id: '1:1', label: '1:1 Square' }
              ].map(r => (
                <button
                  key={r.id}
                  className={`sb-tool-btn ${aspectRatio === r.id ? 'active' : ''}`}
                  style={{ justifyContent: 'space-between', width: '100%' }}
                  onClick={() => { setAspectRatio(r.id); setOpenDropdown(null); }}
                >
                  <span>{r.label}</span>
                  {aspectRatio === r.id && <Check size={13} color="#00E5FF" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Overview Modal */}
        <button
          className="sb-tool-btn sb-tooltip"
          data-tooltip="Sequence Overview Gallery"
          onClick={onOpenOverview}
        >
          <Grid size={15} />
          <span>Overview</span>
        </button>

        {/* Export / Download */}
        <button
          className="sb-tool-btn sb-tooltip"
          data-tooltip="Export PDF / PNG"
          onClick={onOpenExport}
        >
          <Download size={15} />
          <span>Export</span>
        </button>

        {/* Settings */}
        <button
          className="sb-tool-btn sb-tooltip"
          data-tooltip="Settings & Shortcuts"
          onClick={onOpenSettings}
        >
          <Settings size={15} />
        </button>

        {/* Autosave Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '0 6px', fontSize: '0.72rem', color: saveStatus === 'Saving...' ? '#F59E0B' : '#10B981', fontWeight: 600 }}>
          <span className={`sb-status-save-dot ${saveStatus === 'Saving...' ? 'saving' : ''}`} />
          <span>{saveStatus}</span>
        </div>
      </div>
    </header>
  );
};
