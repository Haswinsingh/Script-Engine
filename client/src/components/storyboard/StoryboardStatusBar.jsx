import React from 'react';
import { ZoomIn, ZoomOut, Maximize2, RotateCcw, PanelRight } from 'lucide-react';

export const StoryboardStatusBar = ({
  currentPage = 1,
  totalPages = 1,
  selectionInfo = 'No selection',
  canvasWidth = 1152,
  canvasHeight = 648,
  activeTool = 'pencil',
  zoom = 1,
  onZoomIn = () => {},
  onZoomOut = () => {},
  onFitCanvas = () => {},
  onResetZoom = () => {},
  saveStatus = 'Saved',
  isSceneInfoOpen = true,
  onToggleSceneInfo = () => {}
}) => {
  const formatToolName = (tool) => {
    switch (tool) {
      case 'pencil': return 'Pencil';
      case 'brush': return 'Brush';
      case 'eraser': return 'Eraser';
      case 'eyedropper': return 'Eyedropper';
      case 'text': return 'Text';
      case 'shape': return 'Shape';
      case 'select': return 'Select';
      case 'pan': return 'Pan';
      case 'zoom': return 'Magnifier';
      case 'crop': return 'Crop';
      default: return tool.charAt(0).toUpperCase() + tool.slice(1);
    }
  };

  return (
    <footer className="sb-status-bar">
      {/* Left: Page Index & Selected Object Info */}
      <div className="sb-status-section">
        <span style={{ fontWeight: 600, color: 'var(--text-main, #0F172A)' }}>
          Page {currentPage} of {totalPages}
        </span>
        <div className="sb-status-divider" />
        <span style={{ color: 'var(--text-muted, #475569)' }}>{selectionInfo}</span>
      </div>

      {/* Center: Canvas Dimensions & Active Tool */}
      <div className="sb-status-section">
        <span>{canvasWidth} × {canvasHeight} px</span>
        <div className="sb-status-divider" />
        <span style={{ color: 'var(--color-cyan, #0284C7)', fontWeight: 600 }}>Tool: {formatToolName(activeTool)}</span>
      </div>

      {/* Right: Zoom Controls, Fit, Scene Info Toggle, Save Status */}
      <div className="sb-status-section">
        <button
          className="sb-status-btn"
          onClick={onZoomOut}
          title="Zoom Out"
        >
          <ZoomOut size={13} />
        </button>

        <span style={{ minWidth: 40, textAlign: 'center', fontWeight: 600, color: 'var(--text-main, #0F172A)' }}>
          {Math.round(zoom * 100)}%
        </span>

        <button
          className="sb-status-btn"
          onClick={onZoomIn}
          title="Zoom In"
        >
          <ZoomIn size={13} />
        </button>

        <button
          className="sb-status-btn"
          onClick={onFitCanvas}
          title="Fit Canvas in Viewport"
        >
          <Maximize2 size={12} />
          <span>Fit</span>
        </button>

        <button
          className="sb-status-btn"
          onClick={onResetZoom}
          title="Reset Zoom to 100%"
        >
          <RotateCcw size={12} />
          <span>100%</span>
        </button>

        <div className="sb-status-divider" />

        <button
          className={`sb-status-btn ${isSceneInfoOpen ? 'active' : ''}`}
          onClick={onToggleSceneInfo}
          title={isSceneInfoOpen ? "Hide Scene Information Panel" : "Show Scene Information Panel"}
        >
          <PanelRight size={12} />
          <span>Scene Info</span>
        </button>

        <div className="sb-status-divider" />

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className={`sb-status-save-dot ${saveStatus === 'Saving...' ? 'saving' : ''}`} />
          <span style={{ color: saveStatus === 'Saving...' ? '#F59E0B' : '#10B981', fontWeight: 600 }}>
            {saveStatus}
          </span>
        </div>
      </div>
    </footer>
  );
};
