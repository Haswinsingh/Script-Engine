import React, { useState } from 'react';
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  Lightbulb,
  X
} from 'lucide-react';
import { BeatCard } from './BeatCard';
import { BEAT_COLORS } from './beatSheetConstants';

export const BrainstormPanel = ({
  beats = [],
  isCollapsed = false,
  onToggleCollapse,
  onAddBeat,
  onSelectBeat,
  selectedBeatIds = [],
  onEditBeat,
  onDuplicateBeat,
  onDeleteBeat,
  onDropToBrainstorm,
  onContextMenu,
  width = 320,
  zoomScale = 1
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedColorFilter, setSelectedColorFilter] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  // Filter brainstorm beats
  const filteredBeats = beats.filter((b) => {
    const matchesSearch =
      !searchTerm ||
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.description && b.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.tags && b.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())));

    const matchesColor = !selectedColorFilter || b.color === selectedColorFilter;

    return matchesSearch && matchesColor;
  });

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain') || '{}');
      if (data.beatId && onDropToBrainstorm) {
        onDropToBrainstorm(data.beatId);
      }
    } catch (err) {
      console.warn('Drop error:', err);
    }
  };

  if (isCollapsed) {
    return (
      <div className="brainstorm-collapsed-rail" onClick={onToggleCollapse} title="Expand Brainstorm Panel">
        <div className="brainstorm-rail-btn">
          <ChevronRight size={15} />
        </div>
        <div className="brainstorm-rail-label">
          <Lightbulb size={13} color="#00D9FF" />
          <span>BRAINSTORM ({beats.length})</span>
        </div>
      </div>
    );
  }

  return (
    <aside
      className={`brainstorm-panel ${isDragOver ? 'drag-target-active' : ''}`}
      style={{ width: `${width}px` }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Panel Header */}
      <div className="brainstorm-header">
        <div className="brainstorm-header-top">
          <div className="brainstorm-title-group">
            <div className="brainstorm-icon-badge">
              <Lightbulb size={15} />
            </div>
            <span className="brainstorm-title">BRAINSTORM</span>
            <span className="brainstorm-count-badge">{beats.length}</span>
          </div>

          <button
            className="brainstorm-collapse-btn"
            onClick={onToggleCollapse}
            title="Collapse Brainstorm panel"
          >
            <ChevronLeft size={14} />
          </button>
        </div>

        <p className="brainstorm-subtitle">
          Capture ideas before deciding where they belong.
        </p>

        {/* Primary Action Button */}
        <button
          className="brainstorm-add-btn"
          onClick={() => onAddBeat && onAddBeat({ act: null, pageStart: null, pageEnd: null })}
          title="Create unassigned beat"
        >
          <Plus size={15} />
          <span>New Beat</span>
        </button>

        {/* Search & Filter Bar */}
        <div className="brainstorm-search-row">
          <div className="brainstorm-search-input-wrap">
            <Search size={13} className="search-icon" />
            <input
              type="text"
              placeholder="Search ideas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="brainstorm-search-input"
            />
            {searchTerm && (
              <button
                className="clear-search-btn"
                onClick={() => setSearchTerm('')}
                title="Clear search"
              >
                <X size={11} />
              </button>
            )}
          </div>
        </div>

        {/* Color Palette Filter Bar */}
        <div className="brainstorm-filter-palette">
          <button
            className={`color-filter-pill ${selectedColorFilter === '' ? 'active' : ''}`}
            onClick={() => setSelectedColorFilter('')}
            title="All colors"
          >
            All
          </button>
          {BEAT_COLORS.map((c) => (
            <button
              key={c.id}
              className={`color-filter-dot ${selectedColorFilter === c.hex ? 'active' : ''}`}
              style={{ backgroundColor: c.hex }}
              onClick={() => setSelectedColorFilter(selectedColorFilter === c.hex ? '' : c.hex)}
              title={c.label}
            />
          ))}
        </div>
      </div>

      {/* Beats List / Drop Container */}
      <div className="brainstorm-cards-scroll">
        {filteredBeats.length === 0 ? (
          <div className="brainstorm-empty-state">
            <div className="brainstorm-empty-icon">
              <Lightbulb size={22} />
            </div>
            <p className="empty-title">
              {searchTerm || selectedColorFilter ? 'No matching ideas found' : 'No unassigned ideas yet'}
            </p>
            <p className="empty-desc">
              {searchTerm || selectedColorFilter
                ? 'Try clearing your search or color filter.'
                : 'Capture spontaneous scenes, twists, or character moments before placing them on the timeline.'}
            </p>
            <button
              className="empty-action-btn"
              onClick={() => onAddBeat && onAddBeat({ act: null, pageStart: null, pageEnd: null })}
            >
              <Plus size={13} /> Add an Idea
            </button>
          </div>
        ) : (
          filteredBeats.map((beat, idx) => (
            <BeatCard
              key={beat._id || beat.id || idx}
              beat={beat}
              index={idx}
              isSelected={selectedBeatIds.includes(beat._id || beat.id)}
              onSelect={onSelectBeat}
              onEdit={onEditBeat}
              onDuplicate={onDuplicateBeat}
              onDelete={onDeleteBeat}
              onContextMenu={onContextMenu}
              isTimeline={false}
              zoomScale={zoomScale}
            />
          ))
        )}
      </div>

      {/* Drag Overlay indicator when item is hovered */}
      {isDragOver && (
        <div className="brainstorm-drop-overlay">
          <p>Drop here to move into Brainstorm / Unassigned</p>
        </div>
      )}
    </aside>
  );
};
