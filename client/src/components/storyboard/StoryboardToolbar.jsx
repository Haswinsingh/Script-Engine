import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useProject } from '../../context/ProjectContext';
import {
  ArrowLeft, Undo2, Redo2, MousePointer2, Crop, Image as ImageIcon,
  RotateCw, Pencil, Eraser, Type, ChevronDown, Check,
  Square, Circle, Triangle, Star, Minus, ArrowUpRight,
  Palette, Layers, Eye, LayoutGrid, Download, Settings,
  Sliders, Plus, Copy, Trash2, BringToFront, SendToBack,
  SlidersHorizontal, Menu, X, Sparkles, Feather, Highlighter, Pen,
  MoreHorizontal
} from 'lucide-react';

// Preset color swatches matching prompt requirements exactly
const PRESET_COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'Dark Gray', hex: '#1F2937' },
  { name: 'Gray', hex: '#6B7280' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Red', hex: '#EF4444' },
  { name: 'Orange', hex: '#F97316' },
  { name: 'Yellow', hex: '#FBBF24' },
  { name: 'Green', hex: '#10B981' },
  { name: 'Cyan', hex: '#00E5FF' },
  { name: 'Blue', hex: '#3B82F6' },
  { name: 'Purple', hex: '#8B5CF6' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Brown', hex: '#78350F' }
];

// 7 Brush Options
const BRUSH_OPTIONS = [
  { id: 'pen', name: 'Pen', defaultSize: 2, icon: Pen, desc: 'Sharp, clean line' },
  { id: 'pencil', name: 'Pencil', defaultSize: 2, icon: Pencil, desc: 'Fine sketch stroke' },
  { id: 'marker', name: 'Marker', defaultSize: 10, icon: Highlighter, desc: 'Chisel stroke' },
  { id: 'highlighter', name: 'Highlighter', defaultSize: 14, icon: Highlighter, desc: 'Translucent tint' },
  { id: 'calligraphy', name: 'Calligraphy', defaultSize: 4, icon: Feather, desc: 'Variable dynamic stroke' },
  { id: 'chalk', name: 'Chalk', defaultSize: 6, icon: Sparkles, desc: 'Textured soft edge' },
  { id: 'airbrush', name: 'Airbrush', defaultSize: 16, icon: Sparkles, desc: 'Stippled spray' }
];

// Shapes library
const SHAPE_OPTIONS = [
  { id: 'rect', name: 'Rectangle', icon: Square },
  { id: 'rounded_rect', name: 'Rounded Rectangle', icon: Square },
  { id: 'circle', name: 'Circle', icon: Circle },
  { id: 'ellipse', name: 'Ellipse', icon: Circle },
  { id: 'line', name: 'Line', icon: Minus },
  { id: 'arrow', name: 'Arrow', icon: ArrowUpRight },
  { id: 'triangle', name: 'Triangle', icon: Triangle },
  { id: 'diamond', name: 'Diamond', icon: Square },
  { id: 'star', name: 'Star', icon: Star }
];

// Aspect Ratio Options
const ASPECT_RATIOS = [
  { id: '16:9 Cinematic', label: '16:9', sublabel: 'Cinematic' },
  { id: '4:3 Standard', label: '4:3', sublabel: 'Standard' },
  { id: '1:1 Square', label: '1:1', sublabel: 'Square' },
  { id: '9:16 Vertical', label: '9:16', sublabel: 'Vertical' },
  { id: 'custom', label: 'Custom...', sublabel: 'User-defined' }
];

export const StoryboardToolbar = ({
  activeTool = 'pencil',
  setActiveTool = () => {},
  brushType = 'pencil',
  setBrushType = () => {},
  leftClickColor,
  setLeftClickColor,
  rightClickColor,
  setRightClickColor,
  strokeColor = '#000000',
  setStrokeColor = () => {},
  fillColor = '#ffffff',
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
  onAddLayer = () => {},
  onDuplicateLayer = () => {},
  onDeleteLayer = () => {},
  onBringToFront = () => {},
  onSendToBack = () => {},
  onOpenOverview = () => {},
  onOpenPreview = () => {},
  onOpenExport = () => {},
  onOpenSettings = () => {},
  onToggleSidebarDrawer = () => {},
  isFunctionPanelOpen = true,
  onToggleFunctionPanel = () => {},
  saveStatus = 'Saved'
}) => {
  const navigate = useNavigate();
  const params = useParams();
  const projectContext = useProject?.();
  const activeProject = projectContext?.activeProject;
  const currentProjectId = params?.projectId || activeProject?._id || 'demo';

  // Resolved colors: Color 1 = Left Click, Color 2 = Right Click
  const color1 = leftClickColor !== undefined ? leftClickColor : strokeColor;
  const color2 = rightClickColor !== undefined ? rightClickColor : fillColor;

  const updateColor1 = (hex) => {
    if (setLeftClickColor) setLeftClickColor(hex);
    if (setStrokeColor) setStrokeColor(hex);
  };

  const updateColor2 = (hex) => {
    if (setRightClickColor) setRightClickColor(hex);
    if (setFillColor) setFillColor(hex);
  };

  // Active color slot: 'color1' (Color 1 - Left Click) | 'color2' (Color 2 - Right Click)
  const [activeColorTarget, setActiveColorTarget] = useState('color1');
  // Open dropdown name: 'brushes' | 'shapes' | 'rotate' | 'layers' | 'ratio' | 'more' | null
  const [openDropdown, setOpenDropdown] = useState(null);
  // Mobile drawer state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Custom aspect ratio dialog modal state
  const [showCustomRatioDialog, setShowCustomRatioDialog] = useState(false);
  const [customWidth, setCustomWidth] = useState(1920);
  const [customHeight, setCustomHeight] = useState(1080);

  const toolbarRef = useRef(null);
  const [toolbarWidth, setToolbarWidth] = useState(1400);

  // ResizeObserver measuring available width strictly for responsive layout tiers
  useEffect(() => {
    if (!toolbarRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect) {
          setToolbarWidth(entry.contentRect.width);
        }
      }
    });
    observer.observe(toolbarRef.current);
    setToolbarWidth(toolbarRef.current.clientWidth || window.innerWidth);
    return () => observer.disconnect();
  }, []);

  // Priority tiers:
  // isWide: >= 1220px (Desktop wide / 90% / 100% / 110% zoom) -> Full toolbar, all controls visible directly
  // isMedium: 960px <= width < 1220px (Desktop medium / 125% zoom) -> High & Medium tools visible, Low (Overview, Export) in 'More' dropdown
  // isCompact: 700px <= width < 960px (Desktop compact / 150% zoom) -> High Priority visible, Secondary/Low in 'More'
  // Priority tiers:
  // isWide: >= 1260px (Desktop wide / 90% / 100% / 110% / 125% zoom) -> Full toolbar, all controls visible directly
  // isMedium: 950px <= width < 1260px (Desktop medium / 150% zoom) -> High priority + Brushes + Colors visible, secondary in 'More'
  // isCompact: 700px <= width < 950px (Desktop compact / 175% zoom) -> High priority visible, secondary in 'More'
  // isMobile: < 700px (Mobile / 200% zoom) -> High priority only (Back, Undo, Redo, Select, Draw, Preview) + ☰ More drawer
  const isMobile = toolbarWidth < 700;
  const isCompact = toolbarWidth >= 700 && toolbarWidth < 950;
  const isMedium = toolbarWidth >= 950 && toolbarWidth < 1260;
  const isWide = toolbarWidth >= 1260;

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setIsMobileMenuOpen(false);
        setShowCustomRatioDialog(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleDropdown = (name) => {
    setOpenDropdown(prev => (prev === name ? null : name));
  };

  const handleColorPick = (hex) => {
    if (activeColorTarget === 'color1' || activeColorTarget === 'stroke') {
      updateColor1(hex);
    } else {
      updateColor2(hex);
    }
  };

  const handleRightColorPick = (e, hex) => {
    e.preventDefault();
    updateColor2(hex);
  };

  const activeColorVal = (activeColorTarget === 'color1' || activeColorTarget === 'stroke') ? color1 : color2;

  // Format current aspect ratio display for toolbar badge
  const getAspectRatioDisplay = () => {
    if (aspectRatio.includes('Cinematic')) return { main: '16:9', sub: 'Cinematic' };
    if (aspectRatio.includes('4:3') || aspectRatio.includes('Standard')) return { main: '4:3', sub: 'Standard' };
    if (aspectRatio.includes('1:1') || aspectRatio.includes('Square')) return { main: '1:1', sub: 'Square' };
    if (aspectRatio.includes('9:16') || aspectRatio.includes('Vertical')) return { main: '9:16', sub: 'Vertical' };
    if (aspectRatio.startsWith('Custom:')) {
      const parts = aspectRatio.replace('Custom:', '').trim();
      return { main: 'Custom', sub: parts };
    }
    return { main: '16:9', sub: 'Cinematic' };
  };

  const ratioDisplay = getAspectRatioDisplay();

  const handleBackToEditor = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(`/projects/${currentProjectId}/editor`);
    }
  };

  // Find active brush name & icon
  const currentBrushObj = BRUSH_OPTIONS.find(b => b.id === brushType) || BRUSH_OPTIONS[0];
  const CurrentBrushIcon = currentBrushObj.icon;

  // Find active shape icon
  const currentShapeObj = SHAPE_OPTIONS.find(s => s.id === activeShape) || SHAPE_OPTIONS[0];
  const CurrentShapeIcon = currentShapeObj.icon;

  const handleCustomRatioSubmit = (e) => {
    e.preventDefault();
    if (customWidth > 0 && customHeight > 0) {
      setAspectRatio(`Custom:${customWidth}x${customHeight}`);
      setShowCustomRatioDialog(false);
      setOpenDropdown(null);
    }
  };

  return (
    <header className="sb-cinematic-toolbar" ref={toolbarRef}>
      {/* =========================================================================
          1. HIGH PRIORITY: Back Button & History (Undo/Redo)
          ========================================================================= */}
      <div className="sb-toolbar-group sb-left-group">
        {/* Toggle Storyboard Sidebar / Drawer */}
        <button
          onClick={onToggleSidebarDrawer}
          className="sb-tool-btn sb-icon-btn sb-tooltip"
          data-tooltip="Toggle Storyboard Navigation (Sidebar)"
          title="Toggle Storyboard Navigation"
          type="button"
          aria-label="Toggle Storyboard Navigation"
        >
          <Menu size={15} />
        </button>

        <button
          onClick={handleBackToEditor}
          className="sb-brand-back-btn"
          title="Return to Script Editor"
          type="button"
        >
          <ArrowLeft size={15} className="sb-back-icon" />
          <span className="sb-back-text">{isCompact || isMobile ? 'Back' : 'Storyboard'}</span>
        </button>

        <div className="sb-history-cluster">
          <button
            className="sb-tool-btn sb-icon-btn sb-tooltip"
            data-tooltip="Undo (Ctrl+Z)"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo"
          >
            <Undo2 size={15} />
          </button>
          <button
            className="sb-tool-btn sb-icon-btn sb-tooltip"
            data-tooltip="Redo (Ctrl+Y)"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo"
          >
            <Redo2 size={15} />
          </button>
        </div>
      </div>

      <div className="sb-v-divider" />

      {/* =========================================================================
          2. MAIN TOOLS: Select, Crop, Image, Rotate, Draw, Eraser, Text
          ========================================================================= */}
      <div className="sb-toolbar-group sb-main-tools-group">
        {/* Select Tool - HIGH PRIORITY (Always visible) */}
        <button
          className={`sb-tool-btn sb-icon-btn sb-tooltip ${activeTool === 'select' ? 'active' : ''}`}
          data-tooltip="Select (V)"
          onClick={() => setActiveTool('select')}
          aria-label="Select Tool"
        >
          <MousePointer2 size={15} />
        </button>

        {/* Crop Tool - (Visible if wide) */}
        {isWide && (
          <button
            className={`sb-tool-btn sb-icon-btn sb-tooltip ${activeTool === 'crop' ? 'active' : ''}`}
            data-tooltip="Crop Canvas (C)"
            onClick={() => {
              setActiveTool('crop');
              onCrop?.();
            }}
            aria-label="Crop Tool"
          >
            <Crop size={15} />
          </button>
        )}

        {/* Image Tool - (Visible if wide) */}
        {isWide && (
          <button
            className="sb-tool-btn sb-icon-btn sb-tooltip"
            data-tooltip="Insert Image"
            onClick={onOpenImageUpload}
            aria-label="Insert Image"
          >
            <ImageIcon size={15} />
          </button>
        )}

        {/* Rotate Popover Button - (Visible if wide) */}
        {isWide && (
          <div className="sb-dropdown-wrapper">
            <button
              className={`sb-tool-btn sb-icon-btn sb-tooltip ${openDropdown === 'rotate' ? 'active' : ''}`}
              data-tooltip="Rotate & Flip"
              onClick={() => toggleDropdown('rotate')}
              aria-label="Rotate and Flip"
            >
              <RotateCw size={15} />
            </button>

            {openDropdown === 'rotate' && (
              <div className="sb-dropdown-menu sb-rotate-menu animate-dropdown">
                <div className="sb-dropdown-header">Rotate & Flip</div>
                <button
                  className="sb-dropdown-item"
                  onClick={() => { onRotate?.('90_cw'); setOpenDropdown(null); }}
                >
                  <RotateCw size={14} />
                  <span>Rotate 90° Clockwise</span>
                </button>
                <button
                  className="sb-dropdown-item"
                  onClick={() => { onRotate?.('90_ccw'); setOpenDropdown(null); }}
                >
                  <RotateCw size={14} style={{ transform: 'scaleX(-1)' }} />
                  <span>Rotate 90° Counter-Clockwise</span>
                </button>
                <button
                  className="sb-dropdown-item"
                  onClick={() => { onRotate?.('180'); setOpenDropdown(null); }}
                >
                  <RotateCw size={14} style={{ transform: 'rotate(180deg)' }} />
                  <span>Rotate 180°</span>
                </button>
                <div className="sb-dropdown-divider" />
                <button
                  className="sb-dropdown-item"
                  onClick={() => { onRotate?.('flip_h'); setOpenDropdown(null); }}
                >
                  <SlidersHorizontal size={14} />
                  <span>Flip Horizontal</span>
                </button>
                <button
                  className="sb-dropdown-item"
                  onClick={() => { onRotate?.('flip_v'); setOpenDropdown(null); }}
                >
                  <Sliders size={14} />
                  <span>Flip Vertical</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Draw Tool - HIGH PRIORITY (Always visible) */}
        <button
          className={`sb-tool-btn sb-icon-btn sb-tooltip ${activeTool === 'pencil' || activeTool === 'draw' || activeTool === 'brush' ? 'active' : ''}`}
          data-tooltip="Draw / Brush (P)"
          onClick={() => setActiveTool('pencil')}
          aria-label="Draw Tool"
        >
          <Pencil size={15} />
        </button>

        {/* Eraser Tool - HIGH PRIORITY (Visible on desktop) */}
        {!isMobile && (
          <button
            className={`sb-tool-btn sb-icon-btn sb-tooltip ${activeTool === 'eraser' ? 'active' : ''}`}
            data-tooltip="Eraser (E)"
            onClick={() => setActiveTool('eraser')}
            aria-label="Eraser Tool"
          >
            <Eraser size={15} />
          </button>
        )}

        {/* Text Tool - HIGH PRIORITY (Visible on desktop) */}
        {!isMobile && (
          <button
            className={`sb-tool-btn sb-icon-btn sb-tooltip ${activeTool === 'text' ? 'active' : ''}`}
            data-tooltip="Text (T)"
            onClick={() => setActiveTool('text')}
            aria-label="Text Tool"
          >
            <Type size={15} />
          </button>
        )}
      </div>

      <div className="sb-v-divider" />

      {/* =========================================================================
          3. BRUSHES & SHAPES DROPDOWNS
          ========================================================================= */}
      {!isMobile && (
        <div className="sb-toolbar-group sb-presets-group">
          {/* Brushes Dropdown - Always visible on desktop */}
          <div className="sb-dropdown-wrapper">
            <button
              className={`sb-tool-btn sb-dropdown-btn sb-tooltip ${openDropdown === 'brushes' || activeTool === 'brush' ? 'active' : ''}`}
              data-tooltip="Brushes Library"
              onClick={() => toggleDropdown('brushes')}
            >
              <CurrentBrushIcon size={15} className="sb-accent-icon" />
              <span className="sb-btn-label">Brushes</span>
              <ChevronDown size={12} className={`sb-chevron ${openDropdown === 'brushes' ? 'open' : ''}`} />
            </button>

            {openDropdown === 'brushes' && (
              <div className="sb-dropdown-menu sb-brushes-menu animate-dropdown">
                <div className="sb-dropdown-header">Brush Style</div>
                <div className="sb-brush-list">
                  {BRUSH_OPTIONS.map((brush) => {
                    const BIcon = brush.icon;
                    const isSelected = brushType === brush.id;
                    return (
                      <button
                        key={brush.id}
                        className={`sb-brush-row-btn ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setBrushType(brush.id);
                          setStrokeWidth(brush.defaultSize);
                          setActiveTool('pencil');
                          setOpenDropdown(null);
                        }}
                      >
                        <div className="sb-brush-row-left">
                          <span className="sb-brush-icon-box">
                            <BIcon size={14} />
                          </span>
                          <div className="sb-brush-row-info">
                            <span className="sb-brush-name">{brush.name}</span>
                            <span className="sb-brush-desc">{brush.desc}</span>
                          </div>
                        </div>
                        {isSelected && <Check size={14} className="sb-selected-check" />}
                      </button>
                    );
                  })}
                </div>

                {/* Brush Thickness Slider */}
                <div className="sb-brush-slider-footer">
                  <div className="sb-slider-header">
                    <span className="sb-slider-title">Brush Size</span>
                    <span className="sb-slider-val-badge">{strokeWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="40"
                    value={strokeWidth}
                    onChange={(e) => setStrokeWidth(Number(e.target.value))}
                    className="sb-custom-slider"
                    aria-label="Brush Size Slider"
                  />
                  <div className="sb-slider-scale">
                    <span>1px</span>
                    <span>10px</span>
                    <span>20px</span>
                    <span>40px</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Shapes Dropdown - Visible if wide */}
          {isWide && (
            <div className="sb-dropdown-wrapper">
              <button
                className={`sb-tool-btn sb-dropdown-btn sb-tooltip ${openDropdown === 'shapes' || activeTool === 'shape' ? 'active' : ''}`}
                data-tooltip="Shapes (S)"
                onClick={() => toggleDropdown('shapes')}
              >
                <CurrentShapeIcon size={15} className="sb-accent-icon" />
                <span className="sb-btn-label">Shapes</span>
                <ChevronDown size={12} className={`sb-chevron ${openDropdown === 'shapes' ? 'open' : ''}`} />
              </button>

              {openDropdown === 'shapes' && (
                <div className="sb-dropdown-menu sb-shapes-menu animate-dropdown">
                  <div className="sb-dropdown-header">Vector Shapes</div>
                  <div className="sb-shapes-grid">
                    {SHAPE_OPTIONS.map((shp) => {
                      const SIcon = shp.icon;
                      const isCurrent = activeTool === 'shape' && activeShape === shp.id;
                      return (
                        <button
                          key={shp.id}
                          className={`sb-shape-grid-card ${isCurrent ? 'selected' : ''}`}
                          onClick={() => {
                            setActiveTool('shape');
                            setActiveShape(shp.id);
                            setOpenDropdown(null);
                          }}
                          title={shp.name}
                        >
                          <SIcon size={18} />
                          <span className="sb-shape-card-label">{shp.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Stroke outline style */}
                  <div className="sb-shape-style-footer">
                    <div className="sb-slider-header">
                      <span className="sb-slider-title">Outline Style</span>
                    </div>
                    <div className="sb-style-segmented">
                      {['solid', 'dashed', 'dotted'].map(styleOption => (
                        <button
                          key={styleOption}
                          className={`sb-segment-btn ${strokeStyle === styleOption ? 'active' : ''}`}
                          onClick={() => setStrokeStyle(styleOption)}
                        >
                          {styleOption}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!isMobile && <div className="sb-v-divider" />}

      {/* =========================================================================
          4. COLOR SECTION: Color 1 (Stroke), Color 2 (Fill), Dual-Row 8-Col Matrix
          ========================================================================= */}
      {!isMobile && (
        <div className="sb-toolbar-group sb-color-section-group">
          {/* Color 1 & Color 2 Slots */}
          <div className="sb-color-slots">
            <button
              type="button"
              className={`sb-color-slot-card ${(activeColorTarget === 'color1' || activeColorTarget === 'stroke') ? 'active' : ''}`}
              onClick={() => setActiveColorTarget('color1')}
              title="Color 1: Left Click (Foreground)"
            >
              <div
                className="sb-color-swatch-box"
                style={{
                  backgroundColor: color1 === 'none' ? 'transparent' : color1,
                  position: 'relative'
                }}
              >
                {color1 === 'none' && (
                  <div className="sb-no-fill-diagonal" />
                )}
              </div>
              <span className="sb-slot-caption">Color 1</span>
            </button>

            <button
              type="button"
              className={`sb-color-slot-card ${(activeColorTarget === 'color2' || activeColorTarget === 'fill') ? 'active' : ''}`}
              onClick={() => setActiveColorTarget('color2')}
              title="Color 2: Right Click (Background)"
            >
              <div
                className="sb-color-swatch-box"
                style={{
                  backgroundColor: color2 === 'none' ? 'transparent' : color2,
                  position: 'relative'
                }}
              >
                {color2 === 'none' && (
                  <div className="sb-no-fill-diagonal" />
                )}
              </div>
              <span className="sb-slot-caption">Color 2</span>
            </button>
          </div>

          {/* If compact, show quick custom color picker next to slots */}
          {isCompact && (
            <label className="sb-custom-color-picker-label sb-tooltip" data-tooltip="Pick Color" style={{ alignSelf: 'center' }}>
              <input
                type="color"
                value={activeColorVal === 'none' ? '#000000' : activeColorVal}
                onChange={(e) => handleColorPick(e.target.value)}
                className="sb-native-color-input"
              />
              <Palette size={14} className="sb-picker-icon" />
            </label>
          )}

          {/* 13 Swatches Matrix + Transparent + Custom Picker (Dual-Row 8-Column Grid) - Hidden on compact to prevent overflow */}
          {!isCompact && (
            <div className="sb-preset-swatches-grid">
              {PRESET_COLORS.map((clr) => {
                const isChosen = activeColorVal?.toUpperCase() === clr.hex.toUpperCase();
                return (
                  <button
                    key={clr.hex}
                    type="button"
                    className={`sb-preset-circle ${isChosen ? 'selected' : ''}`}
                    style={{ backgroundColor: clr.hex }}
                    onClick={() => handleColorPick(clr.hex)}
                    onContextMenu={(e) => handleRightColorPick(e, clr.hex)}
                    title={`${clr.name} (${clr.hex}) — Left Click: ${activeColorTarget === 'color2' ? 'Color 2' : 'Color 1'} | Right Click: Color 2`}
                  />
                );
              })}

              {/* Transparent / No Color Button */}
              <button
                type="button"
                className={`sb-preset-circle sb-transparent-circle ${activeColorVal === 'none' ? 'selected' : ''}`}
                onClick={() => handleColorPick('none')}
                onContextMenu={(e) => handleRightColorPick(e, 'none')}
                title="Transparent / No Color — Left Click: Active Color | Right Click: Color 2"
              >
                <div className="sb-no-fill-diagonal" />
              </button>

              {/* Custom Color Eyedropper / Native Input */}
              <label className="sb-custom-color-picker-label sb-tooltip" data-tooltip="Pick Custom Color">
                <input
                  type="color"
                  value={activeColorVal === 'none' ? '#000000' : activeColorVal}
                  onChange={(e) => handleColorPick(e.target.value)}
                  className="sb-native-color-input"
                />
                <Palette size={12} className="sb-picker-icon" />
              </label>
            </div>
          )}
        </div>
      )}

      {!isMobile && !isCompact && <div className="sb-v-divider" />}

      {/* =========================================================================
          5. LAYERS DROPDOWN (Visible if wide)
          ========================================================================= */}
      {isWide && (
        <div className="sb-toolbar-group sb-layers-group">
          <div className="sb-dropdown-wrapper">
            <button
              className={`sb-tool-btn sb-dropdown-btn sb-tooltip ${openDropdown === 'layers' || isLayersOpen ? 'active' : ''}`}
              data-tooltip="Layers System (L)"
              onClick={() => toggleDropdown('layers')}
            >
              <Layers size={15} className="sb-accent-icon" />
              <span className="sb-btn-label">Layers</span>
              <ChevronDown size={12} className={`sb-chevron ${openDropdown === 'layers' ? 'open' : ''}`} />
            </button>

            {openDropdown === 'layers' && (
              <div className="sb-dropdown-menu sb-layers-menu animate-dropdown">
                <div className="sb-dropdown-header">Layer Management</div>
                <button
                  className="sb-dropdown-item"
                  onClick={() => { onAddLayer?.(); setOpenDropdown(null); }}
                >
                  <Plus size={14} color="#00E5FF" />
                  <span>Add Layer</span>
                </button>
                <button
                  className="sb-dropdown-item"
                  onClick={() => { onDuplicateLayer?.(); setOpenDropdown(null); }}
                >
                  <Copy size={14} />
                  <span>Duplicate Layer</span>
                </button>
                <button
                  className="sb-dropdown-item danger"
                  onClick={() => { onDeleteLayer?.(); setOpenDropdown(null); }}
                >
                  <Trash2 size={14} color="#EF4444" />
                  <span>Delete Layer</span>
                </button>

                <div className="sb-dropdown-divider" />

                <button
                  className="sb-dropdown-item"
                  onClick={() => { onBringToFront?.(); setOpenDropdown(null); }}
                >
                  <BringToFront size={14} />
                  <span>Bring to Front</span>
                </button>
                <button
                  className="sb-dropdown-item"
                  onClick={() => { onSendToBack?.(); setOpenDropdown(null); }}
                >
                  <SendToBack size={14} />
                  <span>Send to Back</span>
                </button>

                <div className="sb-dropdown-divider" />

                <button
                  className="sb-dropdown-item"
                  onClick={() => { onToggleLayers?.(); setOpenDropdown(null); }}
                >
                  <Layers size={14} />
                  <span>{isLayersOpen ? 'Hide Layers Panel' : 'Show Layers Panel'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {isWide && <div className="sb-v-divider" />}

      {/* =========================================================================
          6. ASPECT RATIO SELECTOR (Visible if wide)
          ========================================================================= */}
      {isWide && (
        <div className="sb-toolbar-group sb-aspect-group">
          <div className="sb-dropdown-wrapper">
            <button
              className={`sb-tool-btn sb-aspect-ratio-btn sb-tooltip ${openDropdown === 'ratio' ? 'active' : ''}`}
              data-tooltip="Aspect Ratio"
              onClick={() => toggleDropdown('ratio')}
            >
              <div className="sb-aspect-badge-content">
                <span className="sb-aspect-main">{ratioDisplay.main}</span>
                <span className="sb-aspect-sub">{ratioDisplay.sub}</span>
              </div>
              <ChevronDown size={12} className={`sb-chevron ${openDropdown === 'ratio' ? 'open' : ''}`} />
            </button>

            {openDropdown === 'ratio' && (
              <div className="sb-dropdown-menu sb-ratio-menu animate-dropdown">
                <div className="sb-dropdown-header">Canvas Aspect Ratio</div>
                {ASPECT_RATIOS.map((item) => {
                  const isSelected = item.id === 'custom'
                    ? aspectRatio.startsWith('Custom:')
                    : aspectRatio === item.id;

                  return (
                    <button
                      key={item.id}
                      className={`sb-dropdown-item sb-ratio-row ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        if (item.id === 'custom') {
                          setShowCustomRatioDialog(true);
                        } else {
                          setAspectRatio(item.id);
                          setOpenDropdown(null);
                        }
                      }}
                    >
                      <div className="sb-ratio-item-title">
                        <span className="sb-ratio-label">{item.label}</span>
                        <span className="sb-ratio-sublabel">{item.sublabel}</span>
                      </div>
                      {isSelected && <Check size={14} className="sb-selected-check" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Flexible Spacer pushing right-side actions to the end */}
      <div className="sb-toolbar-flex-spacer" />

      {/* =========================================================================
          7. RIGHT SECTION: Preview (High Priority), Overview, Export, More Menu
          ========================================================================= */}
      <div className="sb-toolbar-group sb-right-actions-group">
        {/* Preview Button - HIGH PRIORITY (Always visible) */}
        <button
          className="sb-tool-btn sb-action-pill-btn preview sb-tooltip"
          data-tooltip="Preview Storyboard (Animatic Playback)"
          onClick={onOpenPreview}
        >
          <Eye size={15} />
          <span className="sb-action-btn-text">Preview</span>
        </button>

        {/* Overview Button - LOW PRIORITY (Visible on wide screen) */}
        {isWide && (
          <button
            className="sb-tool-btn sb-action-pill-btn sb-tooltip"
            data-tooltip="Sequence Overview / All Boards"
            onClick={onOpenOverview}
          >
            <LayoutGrid size={15} />
            <span className="sb-action-btn-text">Overview</span>
          </button>
        )}

        {/* Export Button - LOW PRIORITY (Visible on wide screen) */}
        {isWide && (
          <button
            className="sb-tool-btn sb-icon-btn sb-tooltip"
            data-tooltip="Export PDF / PNG / ZIP"
            onClick={onOpenExport}
            aria-label="Export Storyboard"
          >
            <Download size={15} />
          </button>
        )}

        {/* Autosave Status Indicator - Visible on desktop */}
        {!isMobile && (
          <div className="sb-status-save-container" title={`Save state: ${saveStatus}`}>
            <span className={`sb-status-save-dot ${saveStatus === 'Saving...' ? 'saving' : ''}`} />
            <span className="sb-status-save-label">{saveStatus}</span>
          </div>
        )}

        {/* "••• More" dropdown for medium and compact widths */}
        {(isMedium || isCompact) && (
          <div className="sb-dropdown-wrapper">
            <button
              className={`sb-tool-btn sb-icon-btn sb-tooltip ${openDropdown === 'more' ? 'active' : ''}`}
              data-tooltip="More Tools"
              onClick={() => toggleDropdown('more')}
              aria-label="More Options"
            >
              <MoreHorizontal size={16} />
            </button>

            {openDropdown === 'more' && (
              <div className="sb-dropdown-menu sb-more-menu align-right animate-dropdown">
                <div className="sb-dropdown-header">Additional Tools</div>

                {!isWide && (
                  <>
                    <button
                      className="sb-dropdown-item"
                      onClick={() => {
                        setActiveTool('crop');
                        onCrop?.();
                        setOpenDropdown(null);
                      }}
                    >
                      <Crop size={14} />
                      <span>Crop Canvas</span>
                    </button>

                    <button
                      className="sb-dropdown-item"
                      onClick={() => {
                        onOpenImageUpload?.();
                        setOpenDropdown(null);
                      }}
                    >
                      <ImageIcon size={14} />
                      <span>Insert Image</span>
                    </button>

                    <div className="sb-dropdown-divider" />
                    <div className="sb-dropdown-header">Rotate & Flip</div>

                    <button
                      className="sb-dropdown-item"
                      onClick={() => { onRotate?.('90_cw'); setOpenDropdown(null); }}
                    >
                      <RotateCw size={14} />
                      <span>Rotate 90° CW</span>
                    </button>
                    <button
                      className="sb-dropdown-item"
                      onClick={() => { onRotate?.('flip_h'); setOpenDropdown(null); }}
                    >
                      <SlidersHorizontal size={14} />
                      <span>Flip Horizontal</span>
                    </button>

                    <div className="sb-dropdown-divider" />
                    <div className="sb-dropdown-header">Shapes</div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, padding: '4px 6px' }}>
                      {SHAPE_OPTIONS.slice(0, 8).map(s => {
                        const SIcon = s.icon;
                        return (
                          <button
                            key={s.id}
                            className={`sb-shape-grid-card ${activeShape === s.id && activeTool === 'shape' ? 'selected' : ''}`}
                            onClick={() => {
                              setActiveTool('shape');
                              setActiveShape(s.id);
                              setOpenDropdown(null);
                            }}
                            title={s.name}
                            style={{ padding: '6px 4px' }}
                          >
                            <SIcon size={15} />
                          </button>
                        );
                      })}
                    </div>

                    <div className="sb-dropdown-divider" />
                    <div className="sb-dropdown-header">Layers & Canvas</div>

                    <button
                      className="sb-dropdown-item"
                      onClick={() => { onToggleLayers?.(); setOpenDropdown(null); }}
                    >
                      <Layers size={14} />
                      <span>{isLayersOpen ? 'Hide Layers' : 'Show Layers'}</span>
                    </button>
                    <button
                      className="sb-dropdown-item"
                      onClick={() => { onAddLayer?.(); setOpenDropdown(null); }}
                    >
                      <Plus size={14} color="#00E5FF" />
                      <span>Add Layer</span>
                    </button>
                    <button
                      className="sb-dropdown-item"
                      onClick={() => {
                        setShowCustomRatioDialog(true);
                        setOpenDropdown(null);
                      }}
                    >
                      <Sliders size={14} />
                      <span>Ratio: {ratioDisplay.main} ({ratioDisplay.sub})</span>
                    </button>

                    <div className="sb-dropdown-divider" />
                  </>
                )}

                <button
                  className="sb-dropdown-item"
                  onClick={() => {
                    onOpenOverview?.();
                    setOpenDropdown(null);
                  }}
                >
                  <LayoutGrid size={14} />
                  <span>Sequence Overview</span>
                </button>

                <button
                  className="sb-dropdown-item"
                  onClick={() => {
                    onOpenExport?.();
                    setOpenDropdown(null);
                  }}
                >
                  <Download size={14} />
                  <span>Export Storyboard</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Mobile Hamburger Menu Toggle (When width < 700px) */}
        {isMobile && (
          <button
            className="sb-mobile-menu-toggle sb-tool-btn sb-icon-btn"
            onClick={() => setIsMobileMenuOpen(prev => !prev)}
            aria-label="Toggle Secondary Tools"
          >
            {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        )}
      </div>

      {/* =========================================================================
          8. MOBILE DRAWER (Activated on narrow viewports / 200% zoom)
          ========================================================================= */}
      {isMobileMenuOpen && (
        <div className="sb-mobile-drawer animate-drawer">
          <div className="sb-mobile-drawer-header">
            <span>Storyboard Tools</span>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="sb-tool-btn sb-icon-btn"
            >
              <X size={16} />
            </button>
          </div>

          <div className="sb-mobile-drawer-content">
            {/* Primary Drawing Tools */}
            <div className="sb-mobile-section">
              <span className="sb-mobile-section-title">Essential Tools</span>
              <div className="sb-mobile-btn-grid">
                <button
                  className={`sb-mobile-pill ${activeTool === 'eraser' ? 'active' : ''}`}
                  onClick={() => { setActiveTool('eraser'); setIsMobileMenuOpen(false); }}
                >
                  <Eraser size={14} /> Eraser
                </button>
                <button
                  className={`sb-mobile-pill ${activeTool === 'text' ? 'active' : ''}`}
                  onClick={() => { setActiveTool('text'); setIsMobileMenuOpen(false); }}
                >
                  <Type size={14} /> Text
                </button>
                <button
                  className={`sb-mobile-pill ${activeTool === 'crop' ? 'active' : ''}`}
                  onClick={() => { setActiveTool('crop'); onCrop?.(); setIsMobileMenuOpen(false); }}
                >
                  <Crop size={14} /> Crop
                </button>
                <button
                  className="sb-mobile-pill"
                  onClick={() => { onOpenImageUpload?.(); setIsMobileMenuOpen(false); }}
                >
                  <ImageIcon size={14} /> Insert Image
                </button>
              </div>
            </div>

            {/* Aspect Ratio Row */}
            <div className="sb-mobile-section">
              <span className="sb-mobile-section-title">Aspect Ratio</span>
              <div className="sb-mobile-btn-grid">
                {ASPECT_RATIOS.slice(0, 4).map(r => (
                  <button
                    key={r.id}
                    className={`sb-mobile-pill ${aspectRatio === r.id ? 'active' : ''}`}
                    onClick={() => { setAspectRatio(r.id); setIsMobileMenuOpen(false); }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Brushes Row */}
            <div className="sb-mobile-section">
              <span className="sb-mobile-section-title">Brushes</span>
              <div className="sb-mobile-btn-grid">
                {BRUSH_OPTIONS.map(b => (
                  <button
                    key={b.id}
                    className={`sb-mobile-pill ${brushType === b.id ? 'active' : ''}`}
                    onClick={() => {
                      setBrushType(b.id);
                      setStrokeWidth(b.defaultSize);
                      setActiveTool('pencil');
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Layers Controls */}
            <div className="sb-mobile-section">
              <span className="sb-mobile-section-title">Layers</span>
              <div className="sb-mobile-btn-grid">
                <button
                  className="sb-mobile-pill"
                  onClick={() => { onAddLayer?.(); setIsMobileMenuOpen(false); }}
                >
                  + Add Layer
                </button>
                <button
                  className="sb-mobile-pill"
                  onClick={() => { onToggleLayers?.(); setIsMobileMenuOpen(false); }}
                >
                  Toggle Layers Panel
                </button>
                <button
                  className="sb-mobile-pill"
                  onClick={() => { onBringToFront?.(); setIsMobileMenuOpen(false); }}
                >
                  Bring to Front
                </button>
                <button
                  className="sb-mobile-pill"
                  onClick={() => { onSendToBack?.(); setIsMobileMenuOpen(false); }}
                >
                  Send to Back
                </button>
              </div>
            </div>

            {/* Overview and Export */}
            <div className="sb-mobile-section">
              <span className="sb-mobile-section-title">Project Actions</span>
              <div className="sb-mobile-btn-grid">
                <button
                  className="sb-mobile-pill"
                  onClick={() => { onOpenOverview?.(); setIsMobileMenuOpen(false); }}
                >
                  Sequence Overview
                </button>
                <button
                  className="sb-mobile-pill"
                  onClick={() => { onOpenExport?.(); setIsMobileMenuOpen(false); }}
                >
                  Export Project
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          9. CUSTOM ASPECT RATIO MODAL DIALOG
          ========================================================================= */}
      {showCustomRatioDialog && (
        <div className="sb-modal-backdrop" onClick={() => setShowCustomRatioDialog(false)}>
          <div className="sb-custom-ratio-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sb-custom-ratio-header">
              <span className="sb-custom-ratio-title">Custom Canvas Dimensions</span>
              <button
                className="sb-custom-ratio-close"
                onClick={() => setShowCustomRatioDialog(false)}
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCustomRatioSubmit} className="sb-custom-ratio-form">
              <div className="sb-ratio-inputs-row">
                <div className="sb-ratio-input-group">
                  <label>Width (px)</label>
                  <input
                    type="number"
                    min="320"
                    max="3840"
                    value={customWidth}
                    onChange={(e) => setCustomWidth(Number(e.target.value))}
                    required
                  />
                </div>
                <span className="sb-ratio-x">×</span>
                <div className="sb-ratio-input-group">
                  <label>Height (px)</label>
                  <input
                    type="number"
                    min="240"
                    max="2160"
                    value={customHeight}
                    onChange={(e) => setCustomHeight(Number(e.target.value))}
                    required
                  />
                </div>
              </div>
              <div className="sb-custom-ratio-actions">
                <button
                  type="button"
                  className="sb-btn-secondary"
                  onClick={() => setShowCustomRatioDialog(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="sb-btn-primary">
                  Apply Ratio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
