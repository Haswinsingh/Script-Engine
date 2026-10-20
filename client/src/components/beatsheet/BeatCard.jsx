import React, { useState } from 'react';
import {
  MoreVertical,
  Edit2,
  Copy,
  Trash2,
  ArrowRightCircle,
  FileText,
  Tag,
  Maximize2
} from 'lucide-react';

export const BeatCard = ({
  beat,
  index,
  isSelected,
  onSelect,
  onEdit,
  onDuplicate,
  onDelete,
  onOpenInScript,
  onContextMenu,
  onResizeStart,
  isTimeline = false,
  zoomScale = 1
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isImagePreviewOpen, setIsImagePreviewOpen] = useState(false);

  const formattedIndex = String(index + 1).padStart(2, '0');
  const hasPageRange = beat.pageStart != null;
  const isMultiPage = hasPageRange && beat.pageEnd != null && beat.pageEnd > beat.pageStart;

  // Drag start for HTML5 Drag & Drop
  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ beatId: beat._id || beat.id }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleCardClick = (e) => {
    e.stopPropagation();
    if (onSelect) {
      onSelect(beat, e);
    }
  };

  return (
    <>
      <div
        className={`beat-card ${isSelected ? 'selected' : ''} ${isTimeline ? 'timeline-card' : 'brainstorm-card'}`}
        style={{
          '--beat-accent': beat.color || '#00D9FF',
          '--zoom-scale': zoomScale
        }}
        onClick={handleCardClick}
        onContextMenu={(e) => onContextMenu && onContextMenu(e, beat)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        draggable={true}
        onDragStart={handleDragStart}
      >
        {/* Color accent line / glow indicator */}
        <div
          className="beat-card-ribbon"
          style={{ backgroundColor: beat.color || '#00D9FF' }}
        />

        {/* Multi-page Left Resize Handle (Only in Timeline when assigned) */}
        {isTimeline && hasPageRange && onResizeStart && (
          <div
            className="beat-resize-handle left-handle"
            title="Drag to change start page"
            onMouseDown={(e) => {
              e.stopPropagation();
              onResizeStart(e, beat, 'start');
            }}
          />
        )}

        {/* Card Header: Number & Context Menu */}
        <div className="beat-card-header">
          <span className="beat-card-number">{formattedIndex}</span>

          <div className="beat-card-meta-right">
            {hasPageRange && (
              <span className="beat-card-page-badge" title="Page in Screenplay">
                p.{beat.pageStart}{isMultiPage ? `–${beat.pageEnd}` : ''}
              </span>
            )}

            <button
              className="beat-card-icon-btn"
              onClick={(e) => {
                e.stopPropagation();
                onContextMenu && onContextMenu(e, beat);
              }}
              title="Beat actions"
            >
              <MoreVertical size={13} />
            </button>
          </div>
        </div>

        {/* Image Thumbnail (if present) */}
        {beat.image && (
          <div
            className="beat-card-image-wrap"
            onClick={(e) => {
              e.stopPropagation();
              setIsImagePreviewOpen(true);
            }}
            title="Click to view image"
          >
            <img src={beat.image} alt={beat.title} className="beat-card-image" />
            <div className="beat-card-image-zoom-icon">
              <Maximize2 size={10} />
            </div>
          </div>
        )}

        {/* Beat Title */}
        <h4 className="beat-card-title" title={beat.title}>
          {beat.title}
        </h4>

        {/* Short Description */}
        {beat.description && (
          <p className="beat-card-desc">
            {beat.description}
          </p>
        )}

        {/* Tags & Storyline badges */}
        {(beat.storyline || (beat.tags && beat.tags.length > 0)) && (
          <div className="beat-card-tags">
            {beat.storyline && (
              <span className="beat-tag-pill storyline" title={`Storyline: ${beat.storyline}`}>
                {beat.storyline}
              </span>
            )}
            {beat.tags && beat.tags.slice(0, 2).map((tag, idx) => (
              <span key={idx} className="beat-tag-pill">
                {tag}
              </span>
            ))}
            {beat.tags && beat.tags.length > 2 && (
              <span className="beat-tag-pill more">+{beat.tags.length - 2}</span>
            )}
          </div>
        )}

        {/* Quick Hover Action Bar */}
        {isHovered && (
          <div className="beat-card-hover-actions" onClick={(e) => e.stopPropagation()}>
            <button
              className="beat-hover-btn"
              onClick={() => onEdit && onEdit(beat)}
              title="Edit Beat (E)"
            >
              <Edit2 size={11} />
            </button>

            <button
              className="beat-hover-btn"
              onClick={() => onDuplicate && onDuplicate(beat)}
              title="Duplicate Beat (D)"
            >
              <Copy size={11} />
            </button>

            {hasPageRange && onOpenInScript && (
              <button
                className="beat-hover-btn script-btn"
                onClick={() => onOpenInScript(beat)}
                title="Open in Script Editor"
              >
                <FileText size={11} color="#00E5FF" />
              </button>
            )}

            <button
              className="beat-hover-btn delete-btn"
              onClick={() => onDelete && onDelete(beat._id || beat.id || beat)}
              title="Delete Beat"
            >
              <Trash2 size={11} color="#EF4444" />
            </button>
          </div>
        )}

        {/* Multi-page Right Resize Handle (Only in Timeline when assigned) */}
        {isTimeline && hasPageRange && onResizeStart && (
          <div
            className="beat-resize-handle right-handle"
            title="Drag to extend across pages"
            onMouseDown={(e) => {
              e.stopPropagation();
              onResizeStart(e, beat, 'end');
            }}
          />
        )}
      </div>

      {/* Image Lightbox Modal */}
      {isImagePreviewOpen && (
        <div
          className="beat-image-lightbox"
          onClick={() => setIsImagePreviewOpen(false)}
        >
          <div className="beat-image-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={beat.image} alt={beat.title} />
            <div className="beat-image-lightbox-meta">
              <strong>{beat.title}</strong>
              <button
                className="control-btn"
                onClick={() => setIsImagePreviewOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
