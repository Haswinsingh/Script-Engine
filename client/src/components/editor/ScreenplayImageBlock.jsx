import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Maximize2,
  Tag,
  Sliders,
  Check,
  X
} from 'lucide-react';
import { resolveImageUrl } from '../../services/fileService';

export const ScreenplayImageBlock = ({
  block,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onReplace,
  canMoveUp,
  canMoveDown
}) => {
  const containerRef = useRef(null);
  const [isResizing, setIsResizing] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const resizeStartXRef = useRef(0);
  const initialWidthRef = useRef(block.width || 70);

  const displayUrl = resolveImageUrl(block.url);
  const currentWidth = block.width || 70;
  const currentAlignment = block.alignment || 'center';

  // Handle alignment change
  const handleAlignmentChange = (newAlign, e) => {
    e?.stopPropagation();
    onUpdate({ alignment: newAlign });
  };

  // Quick width presets
  const handleWidthPreset = (presetWidth, e) => {
    e?.stopPropagation();
    onUpdate({ width: presetWidth });
  };

  // Caption text change
  const handleCaptionChange = (e) => {
    onUpdate({ caption: e.target.value });
  };

  // Description notes change
  const handleDescriptionChange = (e) => {
    onUpdate({ description: e.target.value });
  };

  // Resize drag handle
  const handleResizeMouseDown = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    resizeStartXRef.current = e.clientX;
    initialWidthRef.current = block.width || 70;

    const handleMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - resizeStartXRef.current;
      const pagePixelWidth = 816; // 8.5in at 96dpi standard
      const deltaPercent = Math.round((deltaX / pagePixelWidth) * 100);
      const newWidth = Math.min(100, Math.max(25, initialWidthRef.current + deltaPercent));
      onUpdate({ width: newWidth });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [block.width, onUpdate]);

  // Justify style mapping
  const alignmentStyles = {
    left: 'flex-start',
    center: 'center',
    right: 'flex-end'
  };

  return (
    <div
      ref={containerRef}
      className={`screenplay-image-block-wrapper ${isSelected ? 'selected' : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: alignmentStyles[currentAlignment] || 'center',
        margin: '18px 0',
        width: '100%',
        position: 'relative',
        breakInside: 'avoid',
        pageBreakInside: 'avoid'
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* FLOATING ACTION TOOLBAR (Visible strictly when selected) */}
      {isSelected && (
        <div
          className="image-floating-toolbar"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Alignment Controls */}
          <div className="toolbar-btn-group">
            <button
              type="button"
              className={`toolbar-btn ${currentAlignment === 'left' ? 'active' : ''}`}
              title="Align Left"
              onClick={(e) => handleAlignmentChange('left', e)}
            >
              <AlignLeft size={13} />
            </button>
            <button
              type="button"
              className={`toolbar-btn ${currentAlignment === 'center' ? 'active' : ''}`}
              title="Align Center"
              onClick={(e) => handleAlignmentChange('center', e)}
            >
              <AlignCenter size={13} />
            </button>
            <button
              type="button"
              className={`toolbar-btn ${currentAlignment === 'right' ? 'active' : ''}`}
              title="Align Right"
              onClick={(e) => handleAlignmentChange('right', e)}
            >
              <AlignRight size={13} />
            </button>
          </div>

          <span className="toolbar-divider" />

          {/* Width Presets */}
          <div className="toolbar-btn-group">
            {[40, 65, 85, 100].map((w) => (
              <button
                key={w}
                type="button"
                className={`toolbar-btn ${currentWidth === w ? 'active' : ''}`}
                title={`Set width to ${w}%`}
                onClick={(e) => handleWidthPreset(w, e)}
              >
                {w}%
              </button>
            ))}
          </div>

          <span className="toolbar-divider" />

          {/* Reordering Controls */}
          <div className="toolbar-btn-group">
            <button
              type="button"
              className="toolbar-btn"
              title="Move Up in Script"
              disabled={!canMoveUp}
              onClick={(e) => {
                e.stopPropagation();
                onMoveUp();
              }}
            >
              <ArrowUp size={13} />
            </button>
            <button
              type="button"
              className="toolbar-btn"
              title="Move Down in Script"
              disabled={!canMoveDown}
              onClick={(e) => {
                e.stopPropagation();
                onMoveDown();
              }}
            >
              <ArrowDown size={13} />
            </button>
          </div>

          <span className="toolbar-divider" />

          {/* Full Preview */}
          <button
            type="button"
            className="toolbar-btn"
            title="Full-Size Preview"
            onClick={(e) => {
              e.stopPropagation();
              setShowFullPreview(true);
            }}
          >
            <Maximize2 size={13} />
          </button>

          {/* Replace Image */}
          <button
            type="button"
            className="toolbar-btn"
            title="Replace Image"
            onClick={(e) => {
              e.stopPropagation();
              onReplace();
            }}
          >
            <RefreshCw size={13} />
          </button>

          {/* Delete Image */}
          <button
            type="button"
            className="toolbar-btn toolbar-btn-danger"
            title="Remove from Screenplay (Preserves in Project Files)"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}

      {/* IMAGE CONTAINER WITH CORNER RESIZE HANDLES */}
      <div
        className={`image-inner-container ${isSelected ? 'image-selected-frame' : ''}`}
        style={{
          width: `${currentWidth}%`,
          maxWidth: '100%',
          position: 'relative'
        }}
      >
        <img
          src={displayUrl}
          alt={block.caption || 'Screenplay Reference'}
          className="screenplay-embedded-image"
          style={{
            width: '100%',
            height: 'auto',
            maxHeight: '480px',
            objectFit: 'contain',
            display: 'block',
            borderRadius: isSelected ? '6px' : '4px',
            userSelect: 'none'
          }}
          loading="lazy"
        />

        {/* Category Pill Tag (Overlay top-left) */}
        {block.category && (
          <div className="image-category-pill">
            <Tag size={10} />
            <span>{block.category}</span>
          </div>
        )}

        {/* Selected-State Corner Resize Handle */}
        {isSelected && (
          <div
            className={`image-resize-handle bottom-right ${isResizing ? 'active' : ''}`}
            onMouseDown={handleResizeMouseDown}
            title="Drag to resize image width"
          >
            <span className="handle-dot" />
          </div>
        )}
      </div>

      {/* CAPTION & DESCRIPTIVE NOTES (Rendered underneath image in clean screenplay typography) */}
      <div
        className="screenplay-image-caption-area"
        style={{
          width: `${currentWidth}%`,
          maxWidth: '100%',
          textAlign: currentAlignment
        }}
      >
        {isSelected ? (
          <div className="caption-edit-mode" onClick={(e) => e.stopPropagation()}>
            <input
              type="text"
              className="screenplay-caption-input"
              value={block.caption || ''}
              onChange={handleCaptionChange}
              placeholder="Add image caption (e.g. FIG 1: ABANDONED RESEARCH FACILITY)..."
            />
            {block.description !== undefined && (
              <input
                type="text"
                className="screenplay-notes-input"
                value={block.description || ''}
                onChange={handleDescriptionChange}
                placeholder="Visual notes (e.g. High contrast, anamorphic lens flare)..."
              />
            )}
          </div>
        ) : (
          <div className="caption-clean-mode">
            {block.caption && (
              <p className="screenplay-caption-text">
                [ {block.caption.toUpperCase()} ]
              </p>
            )}
            {block.description && (
              <p className="screenplay-description-text">
                Note: {block.description}
              </p>
            )}
          </div>
        )}
      </div>

      {/* FULL PREVIEW MODAL */}
      {showFullPreview && (
        <div
          className="image-full-preview-backdrop"
          onClick={(e) => {
            e.stopPropagation();
            setShowFullPreview(false);
          }}
        >
          <div className="image-full-preview-container" onClick={(e) => e.stopPropagation()}>
            <div className="preview-top-bar">
              <span className="preview-title">{block.caption || 'Visual Reference'}</span>
              <button
                type="button"
                className="preview-close-btn"
                onClick={() => setShowFullPreview(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="preview-image-scroll">
              <img
                src={displayUrl}
                alt={block.caption || 'Full Preview'}
                className="full-view-img"
              />
            </div>
            {(block.caption || block.description) && (
              <div className="preview-bottom-bar">
                {block.caption && <strong>{block.caption}</strong>}
                {block.description && <p>{block.description}</p>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
