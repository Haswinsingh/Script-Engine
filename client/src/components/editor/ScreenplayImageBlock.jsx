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
  Maximize,
  RotateCw,
  Crop,
  Tag,
  Sliders,
  Check,
  X,
  Layers,
  FileText,
  Move,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { resolveImageUrl } from '../../services/fileService';

export const WRAP_MODES = [
  { id: 'inline', label: 'In Line with Text', desc: 'Standard screenplay block positioned between text elements' },
  { id: 'square', label: 'Square', desc: 'Screenplay text wraps cleanly around the image rectangle' },
  { id: 'tight', label: 'Tight', desc: 'Text wraps tightly along the image borders' },
  { id: 'through', label: 'Through', desc: 'Text flows around the image frame' },
  { id: 'top-bottom', label: 'Top and Bottom', desc: 'Text stops above the image and resumes underneath' },
  { id: 'behind', label: 'Behind Text', desc: 'Cinematic watermark layer with text rendered on top' },
  { id: 'front', label: 'In Front of Text', desc: 'Floating overlay placed above screenplay elements' }
];

export const CROP_PRESETS = [
  { id: 'original', label: 'Original Aspect', ratio: null },
  { id: '16:9', label: '16:9 (Widescreen)', ratio: 16 / 9 },
  { id: '2.39:1', label: '2.39:1 (Anamorphic)', ratio: 2.39 },
  { id: '4:3', label: '4:3 (Academy)', ratio: 4 / 3 },
  { id: '1:1', label: '1:1 (Square)', ratio: 1.0 },
  { id: '3:2', label: '3:2 (35mm Still)', ratio: 1.5 }
];

export const ScreenplayImageBlock = ({
  block,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onReplace,
  onRetry,
  canMoveUp,
  canMoveDown
}) => {
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const [imgLoadError, setImgLoadError] = useState(false);
  const [showWrapMenu, setShowWrapMenu] = useState(false);
  const [showCropMenu, setShowCropMenu] = useState(false);
  const [showSizePopover, setShowSizePopover] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  // Resize reference tracking
  const activeHandleRef = useRef(null);
  const startDragRef = useRef({ x: 0, y: 0, width: 70, height: 0 });

  const displayUrl = resolveImageUrl(block.url);
  const currentWidth = block.width !== undefined ? Number(block.width) : 70;
  const currentAlignment = block.alignment || 'center';
  const currentWrapMode = block.wrapMode || 'inline';
  const currentRotation = block.rotation ? Number(block.rotation) : 0;
  const currentCrop = block.cropAspect || 'original';

  // Measure natural dimensions on initial image load if not present
  const handleImageLoad = (e) => {
    const naturalWidth = e.target.naturalWidth || 800;
    const naturalHeight = e.target.naturalHeight || 450;
    const aspectRatio = naturalWidth / Math.max(1, naturalHeight);

    if (!block.naturalWidth || !block.aspectRatio) {
      onUpdate({
        naturalWidth,
        naturalHeight,
        aspectRatio: Number(aspectRatio.toFixed(3))
      });
    }
  };

  // Reset load error state if url changes
  useEffect(() => {
    setImgLoadError(false);
  }, [displayUrl]);

  // Close floating menus when clicking outside
  useEffect(() => {
    if (!isSelected) {
      setShowWrapMenu(false);
      setShowCropMenu(false);
      setShowSizePopover(false);
    }
  }, [isSelected]);

  // Handle alignment change
  const handleAlignmentChange = (newAlign, e) => {
    e?.stopPropagation();
    onUpdate({ alignment: newAlign });
  };

  // Handle wrap mode change
  const handleWrapModeSelect = (modeId, e) => {
    e?.stopPropagation();
    onUpdate({ wrapMode: modeId });
    setShowWrapMenu(false);
  };

  // Handle crop preset change
  const handleCropPresetSelect = (preset, e) => {
    e?.stopPropagation();
    onUpdate({
      cropAspect: preset.id,
      ...(preset.ratio ? { aspectRatio: Number(preset.ratio.toFixed(3)) } : {})
    });
    setShowCropMenu(false);
  };

  // Rotate 90° clockwise
  const handleRotateClick = (e) => {
    e?.stopPropagation();
    const nextRotation = (currentRotation + 90) % 360;
    onUpdate({ rotation: nextRotation });
  };

  // Fit to Page Width (100% within page margins)
  const handleFitToPage = (e) => {
    e?.stopPropagation();
    onUpdate({ width: 100 });
  };

  // Quick width presets
  const handleWidthPreset = (presetWidth, e) => {
    e?.stopPropagation();
    onUpdate({ width: presetWidth });
  };

  // Caption & Description change
  const handleCaptionChange = (e) => {
    onUpdate({ caption: e.target.value });
  };

  const handleDescriptionChange = (e) => {
    onUpdate({ description: e.target.value });
  };

  // 8-HANDLE RESIZE SYSTEM (Word-style proportional & directional)
  const startResizeDrag = useCallback((handleType, e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    activeHandleRef.current = handleType;

    const initialWidth = block.width !== undefined ? Number(block.width) : 70;
    const initialHeight = imageRef.current ? imageRef.current.offsetHeight : 300;

    startDragRef.current = {
      x: e.clientX,
      y: e.clientY,
      width: initialWidth,
      height: initialHeight
    };

    const handleMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startDragRef.current.x;
      const deltaY = moveEvent.clientY - startDragRef.current.y;
      const pageContentWidthPx = 600; // 6.25in printable area

      let newWidthPercent = startDragRef.current.width;
      let newHeightPx = startDragRef.current.height;

      // Calculate directional changes
      if (handleType === 'se' || handleType === 'e') {
        const deltaPercent = Math.round((deltaX / pageContentWidthPx) * 100);
        newWidthPercent = Math.min(100, Math.max(20, startDragRef.current.width + deltaPercent));
      } else if (handleType === 'sw' || handleType === 'w') {
        const deltaPercent = Math.round((-deltaX / pageContentWidthPx) * 100);
        newWidthPercent = Math.min(100, Math.max(20, startDragRef.current.width + deltaPercent));
      } else if (handleType === 'ne') {
        const deltaPercent = Math.round((deltaX / pageContentWidthPx) * 100);
        newWidthPercent = Math.min(100, Math.max(20, startDragRef.current.width + deltaPercent));
      } else if (handleType === 'nw') {
        const deltaPercent = Math.round((-deltaX / pageContentWidthPx) * 100);
        newWidthPercent = Math.min(100, Math.max(20, startDragRef.current.width + deltaPercent));
      } else if (handleType === 's') {
        newHeightPx = Math.min(550, Math.max(60, startDragRef.current.height + deltaY));
      } else if (handleType === 'n') {
        newHeightPx = Math.min(550, Math.max(60, startDragRef.current.height - deltaY));
      }

      if (handleType === 's' || handleType === 'n') {
        onUpdate({ height: newHeightPx });
      } else {
        onUpdate({ width: newWidthPercent });
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [block.width, onUpdate]);

  // Compute layout & text-wrapping styles based on MS Word wrapMode
  const getContainerStyles = () => {
    const base = {
      position: 'relative',
      breakInside: 'avoid',
      pageBreakInside: 'avoid',
      userSelect: 'none'
    };

    // Alignment justify
    const alignJustify = {
      left: 'flex-start',
      center: 'center',
      right: 'flex-end'
    };

    if (currentWrapMode === 'square' || currentWrapMode === 'tight' || currentWrapMode === 'through') {
      const isRight = currentAlignment === 'right';
      return {
        ...base,
        float: isRight ? 'right' : 'left',
        margin: isRight
          ? (currentWrapMode === 'tight' ? '4px 0 10px 14px' : '6px 0 16px 22px')
          : (currentWrapMode === 'tight' ? '4px 14px 10px 0' : '6px 22px 16px 0'),
        width: `${currentWidth}%`,
        maxWidth: '100%',
        clear: 'none',
        zIndex: isSelected ? 20 : 5
      };
    }

    if (currentWrapMode === 'behind') {
      return {
        ...base,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: alignJustify[currentAlignment] || 'center',
        margin: '12px 0',
        opacity: isSelected ? 0.85 : 0.28,
        filter: isSelected ? 'none' : 'grayscale(15%)',
        zIndex: 1,
        pointerEvents: 'auto'
      };
    }

    if (currentWrapMode === 'front') {
      return {
        ...base,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: alignJustify[currentAlignment] || 'center',
        margin: '14px 0',
        zIndex: 25,
        boxShadow: '0 16px 36px rgba(0, 0, 0, 0.35)'
      };
    }

    // Default: 'inline' or 'top-bottom'
    return {
      ...base,
      display: 'flex',
      flexDirection: 'column',
      alignItems: alignJustify[currentAlignment] || 'center',
      margin: '18px 0',
      width: '100%',
      clear: 'both',
      zIndex: isSelected ? 20 : 5
    };
  };

  return (
    <div
      ref={containerRef}
      className={`screenplay-image-block-wrapper ${isSelected ? 'selected' : ''} wrap-${currentWrapMode}`}
      style={getContainerStyles()}
      draggable={isSelected && !isResizing}
      onDragStart={(e) => {
        e.stopPropagation();
        e.dataTransfer.setData(
          'application/json',
          JSON.stringify({
            type: 'se_internal_image_block',
            blockId: block.id
          })
        );
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* =========================================================
          MICROSOFT WORD-STYLE FLOATING CONTEXTUAL TOOLBAR
          ========================================================= */}
      {isSelected && (
        <div
          className="image-floating-toolbar ms-word-toolbar"
          onClick={(e) => e.stopPropagation()}
        >
          {/* 0. Drag to Reposition Move Handle */}
          <div
            className="toolbar-btn drag-reposition-handle"
            draggable={true}
            onDragStart={(e) => {
              e.stopPropagation();
              e.dataTransfer.setData(
                'application/json',
                JSON.stringify({
                  type: 'se_internal_image_block',
                  blockId: block.id
                })
              );
              e.dataTransfer.effectAllowed = 'move';
            }}
            title="Drag to reposition this image anywhere in the screenplay"
            style={{ cursor: 'grab' }}
          >
            <Move size={13} color="#00E5FF" />
            <span className="toolbar-btn-text" style={{ color: '#00E5FF' }}>Move</span>
          </div>

          <span className="toolbar-divider" />

          {/* 1. Layout / Text Wrapping Options */}
          <div className="toolbar-popover-anchor">
            <button
              type="button"
              className={`toolbar-btn ${showWrapMenu ? 'active' : ''}`}
              title="Text Wrapping Options (In Line, Square, Tight, Behind, Front)"
              onClick={() => {
                setShowWrapMenu(!showWrapMenu);
                setShowCropMenu(false);
                setShowSizePopover(false);
              }}
            >
              <Layers size={13} />
              <span className="toolbar-btn-text">Wrap</span>
            </button>

            {showWrapMenu && (
              <div className="ms-word-popover-menu wrap-menu">
                <div className="popover-title">TEXT WRAPPING (MS WORD)</div>
                {WRAP_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    className={`popover-menu-item ${currentWrapMode === mode.id ? 'active' : ''}`}
                    onClick={(e) => handleWrapModeSelect(mode.id, e)}
                  >
                    <div className="menu-item-info">
                      <span className="menu-item-label">{mode.label}</span>
                      <span className="menu-item-desc">{mode.desc}</span>
                    </div>
                    {currentWrapMode === mode.id && <Check size={14} color="#00E5FF" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="toolbar-divider" />

          {/* 2. Alignment Controls */}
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

          {/* 3. Resize / Dimensions Menu */}
          <div className="toolbar-popover-anchor">
            <button
              type="button"
              className={`toolbar-btn ${showSizePopover ? 'active' : ''}`}
              title="Resize Width & Scaling"
              onClick={() => {
                setShowSizePopover(!showSizePopover);
                setShowWrapMenu(false);
                setShowCropMenu(false);
              }}
            >
              <Sliders size={13} />
              <span className="toolbar-btn-text">{currentWidth}%</span>
            </button>

            {showSizePopover && (
              <div className="ms-word-popover-menu size-menu">
                <div className="popover-title">WIDTH PRESETS & SIZING</div>
                <div className="size-presets-grid">
                  {[35, 50, 70, 85, 100].map((w) => (
                    <button
                      key={w}
                      type="button"
                      className={`size-preset-pill ${currentWidth === w ? 'active' : ''}`}
                      onClick={(e) => {
                        handleWidthPreset(w, e);
                        setShowSizePopover(false);
                      }}
                    >
                      {w === 100 ? 'Fit Page (100%)' : `${w}%`}
                    </button>
                  ))}
                </div>

                <div className="size-slider-row">
                  <span className="slider-label">Scale: {currentWidth}%</span>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    step="5"
                    value={currentWidth}
                    onChange={(e) => onUpdate({ width: Number(e.target.value) })}
                    className="neu-slider"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. Fit to Page Width Button */}
          <button
            type="button"
            className={`toolbar-btn ${currentWidth === 100 ? 'active' : ''}`}
            title="Fit to Page Width (100%)"
            onClick={handleFitToPage}
          >
            <Maximize size={13} />
          </button>

          <span className="toolbar-divider" />

          {/* 5. Rotate 90° Clockwise */}
          <button
            type="button"
            className="toolbar-btn"
            title={`Rotate 90° Clockwise (Current: ${currentRotation}°)`}
            onClick={handleRotateClick}
          >
            <RotateCw size={13} />
            {currentRotation > 0 && <span className="rotation-tag">{currentRotation}°</span>}
          </button>

          {/* 6. Crop / Aspect Ratio Presets */}
          <div className="toolbar-popover-anchor">
            <button
              type="button"
              className={`toolbar-btn ${showCropMenu ? 'active' : ''}`}
              title="Cinematic Crop & Aspect Ratio Presets"
              onClick={() => {
                setShowCropMenu(!showCropMenu);
                setShowWrapMenu(false);
                setShowSizePopover(false);
              }}
            >
              <Crop size={13} />
              <span className="toolbar-btn-text">{currentCrop}</span>
            </button>

            {showCropMenu && (
              <div className="ms-word-popover-menu crop-menu">
                <div className="popover-title">CINEMATIC ASPECT PRESETS</div>
                {CROP_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`popover-menu-item ${currentCrop === preset.id ? 'active' : ''}`}
                    onClick={(e) => handleCropPresetSelect(preset, e)}
                  >
                    <span>{preset.label}</span>
                    {currentCrop === preset.id && <Check size={14} color="#00E5FF" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="toolbar-divider" />

          {/* 7. Reorder Move Up / Move Down */}
          <div className="toolbar-btn-group">
            <button
              type="button"
              className="toolbar-btn"
              title="Move Up between screenplay blocks"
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
              title="Move Down between screenplay blocks"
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

          {/* 8. Full Preview */}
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

          {/* 9. Replace Image */}
          <button
            type="button"
            className="toolbar-btn"
            title="Replace Image (Keep previous in Files)"
            onClick={(e) => {
              e.stopPropagation();
              onReplace();
            }}
          >
            <RefreshCw size={13} />
          </button>

          {/* 10. Delete Image */}
          <button
            type="button"
            className="toolbar-btn toolbar-btn-danger"
            title="Remove from screenplay (Safely retained in Project Files)"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}

      {/* =========================================================
          IMAGE INNER CONTAINER WITH 8 RESIZE HANDLES & ROTATION HANDLE
          ========================================================= */}
      <div
        className={`image-inner-container ${isSelected ? 'image-selected-frame' : ''}`}
        style={{
          width: currentWrapMode.includes('square') || currentWrapMode === 'tight' ? '100%' : `${currentWidth}%`,
          maxWidth: '100%',
          position: 'relative',
          transform: currentRotation ? `rotate(${currentRotation}deg)` : undefined,
          transition: isResizing ? 'none' : 'transform 0.2s ease, width 0.15s ease'
        }}
      >
        {(imgLoadError || block.uploadError) ? (
          <div className="image-error-fallback">
            <AlertCircle size={28} color="#EF4444" />
            <div className="error-fallback-info">
              <span className="error-title">Image Unavailable</span>
              <span className="error-desc">{block.uploadError ? 'Upload failed' : 'Could not load image resource'}</span>
            </div>
            <div className="error-actions">
              {onRetry && (
                <button
                  type="button"
                  className="image-error-btn retry-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgLoadError(false);
                    onRetry();
                  }}
                >
                  <RefreshCw size={12} />
                  <span>Retry</span>
                </button>
              )}
              {onReplace && (
                <button
                  type="button"
                  className="image-error-btn replace-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReplace();
                  }}
                >
                  <span>Replace</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <img
            ref={imageRef}
            src={displayUrl}
            alt={block.caption || 'Screenplay Reference'}
            className="screenplay-embedded-image"
            onLoad={handleImageLoad}
            onError={() => setImgLoadError(true)}
            style={{
              width: '100%',
              height: block.height ? `${block.height}px` : 'auto',
              maxHeight: '520px',
              objectFit: currentCrop === 'original' ? 'contain' : 'cover',
              aspectRatio: currentCrop !== 'original' && block.aspectRatio ? `${block.aspectRatio}` : undefined,
              display: 'block',
              borderRadius: isSelected ? '6px' : '4px',
              userSelect: 'none'
            }}
            loading="lazy"
          />
        )}

        {/* Uploading Progress Spinner Overlay */}
        {block.isUploading && (
          <div className="image-uploading-overlay">
            <div className="image-uploading-spinner">
              <Loader2 size={24} className="spin-icon" color="#00E5FF" />
            </div>
            <span className="image-uploading-text">Uploading to project...</span>
          </div>
        )}

        {/* Category Pill Tag */}
        {block.category && (
          <div className="image-category-pill">
            <Tag size={10} />
            <span>{block.category}</span>
          </div>
        )}

        {/* 8-HANDLE MICROSOFT WORD-STYLE RESIZE SYSTEM */}
        {isSelected && (
          <>
            {/* Top Rotation Handle */}
            <div
              className="image-rotation-handle"
              title="Click to rotate 90°"
              onClick={handleRotateClick}
            >
              <div className="rotation-stem" />
              <div className="rotation-ball">
                <RotateCw size={10} color="#050B14" />
              </div>
            </div>

            {/* 4 Corner Handles (Proportional) */}
            <div
              className="image-handle handle-nw"
              onMouseDown={(e) => startResizeDrag('nw', e)}
              title="Resize Proportional (NW)"
            />
            <div
              className="image-handle handle-ne"
              onMouseDown={(e) => startResizeDrag('ne', e)}
              title="Resize Proportional (NE)"
            />
            <div
              className="image-handle handle-se"
              onMouseDown={(e) => startResizeDrag('se', e)}
              title="Resize Proportional (SE)"
            />
            <div
              className="image-handle handle-sw"
              onMouseDown={(e) => startResizeDrag('sw', e)}
              title="Resize Proportional (SW)"
            />

            {/* 4 Edge Handles (Directional) */}
            <div
              className="image-handle handle-n"
              onMouseDown={(e) => startResizeDrag('n', e)}
              title="Adjust Height (N)"
            />
            <div
              className="image-handle handle-e"
              onMouseDown={(e) => startResizeDrag('e', e)}
              title="Adjust Width (E)"
            />
            <div
              className="image-handle handle-s"
              onMouseDown={(e) => startResizeDrag('s', e)}
              title="Adjust Height (S)"
            />
            <div
              className="image-handle handle-w"
              onMouseDown={(e) => startResizeDrag('w', e)}
              title="Adjust Width (W)"
            />
          </>
        )}
      </div>

      {/* =========================================================
          ATTACHED CAPTION & SCENE DESCRIPTION AREA
          ========================================================= */}
      <div
        className="screenplay-image-caption-area"
        style={{
          width: currentWrapMode.includes('square') || currentWrapMode === 'tight' ? '100%' : `${currentWidth}%`,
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
              placeholder="Caption: e.g. Futuristic underground control room..."
            />
            <input
              type="text"
              className="screenplay-notes-input"
              value={block.description || ''}
              onChange={handleDescriptionChange}
              placeholder="Description: e.g. Blue ambient lighting, reflective floor and cinematic wide-angle composition..."
            />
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
