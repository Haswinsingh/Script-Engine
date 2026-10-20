import React, { useRef, useEffect, useState } from 'react';
import {
  Plus,
  ChevronDown,
  ChevronRight,
  Settings,
  Edit2,
  MapPin,
  Layers,
  Flag
} from 'lucide-react';
import { BeatCard } from './BeatCard';

export const StoryMapTimeline = ({
  acts = [],
  sequences = [],
  structurePoints = [],
  beats = [],
  selectedBeatIds = [],
  onSelectBeat,
  onAddBeatToPage,
  onEditBeat,
  onDuplicateBeat,
  onDeleteBeat,
  onOpenInScript,
  onContextMenu,
  onEditAct,
  onAddSequence,
  onAddStructurePoint,
  onDropBeatToPage,
  onResizeBeat,
  zoomScale = 1,
  currentPage = 1,
  onVisiblePageChange
}) => {
  const [collapsedActIds, setCollapsedActIds] = useState(new Set());
  const [dragOverPage, setDragOverPage] = useState(null);
  const scrollContainerRef = useRef(null);

  const toggleCollapseAct = (actId) => {
    setCollapsedActIds((prev) => {
      const next = new Set(prev);
      if (next.has(actId)) {
        next.delete(actId);
      } else {
        next.add(actId);
      }
      return next;
    });
  };

  // Drag over handler for a page column
  const handlePageDragOver = (e, pageNum) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverPage !== pageNum) {
      setDragOverPage(pageNum);
    }
  };

  const handlePageDragLeave = () => {
    setDragOverPage(null);
  };

  const handlePageDrop = (e, actName, pageNum) => {
    e.preventDefault();
    setDragOverPage(null);
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain') || '{}');
      if (data.beatId && onDropBeatToPage) {
        onDropBeatToPage(data.beatId, actName, pageNum);
      }
    } catch (err) {
      console.warn('Page drop error:', err);
    }
  };

  // Multi-page resize handle drag interaction
  const handleResizeStart = (e, beat, edge) => {
    e.stopPropagation();
    const startX = e.clientX;
    const initialStart = beat.pageStart || 1;
    const initialEnd = beat.pageEnd || initialStart;
    const columnWidth = 140 * zoomScale; // approximate page column width in px

    const handleMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const pageDelta = Math.round(deltaX / columnWidth);

      if (edge === 'end') {
        const newEnd = Math.max(initialStart, initialEnd + pageDelta);
        if (newEnd !== beat.pageEnd && onResizeBeat) {
          onResizeBeat(beat._id || beat.id, initialStart, newEnd);
        }
      } else if (edge === 'start') {
        const newStart = Math.max(1, Math.min(initialEnd, initialStart + pageDelta));
        if (newStart !== beat.pageStart && onResizeBeat) {
          onResizeBeat(beat._id || beat.id, newStart, initialEnd);
        }
      }
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Track current visible page on scroll
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const handleScroll = () => {
      const scrollLeft = el.scrollLeft;
      const columnWidth = 140 * zoomScale;
      const approxPage = Math.max(1, Math.floor(scrollLeft / columnWidth) + 1);
      if (onVisiblePageChange) {
        onVisiblePageChange(approxPage);
      }
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [zoomScale, onVisiblePageChange]);

  return (
    <div
      className="story-map-timeline-container"
      ref={scrollContainerRef}
      style={{ '--zoom-scale': zoomScale }}
    >
      <div className="story-map-acts-flow">
        {acts.map((act) => {
          const isCollapsed = collapsedActIds.has(act.id || act.name);
          const actBeats = beats.filter((b) => b.act === act.name);
          const start = act.startPage || 1;
          const end = act.endPage || start + 10;
          const totalPages = Math.max(1, end - start + 1);

          // Build array of pages in this act
          const pageNumbers = [];
          for (let p = start; p <= end; p++) {
            pageNumbers.push(p);
          }

          // Sequences in this act
          const actSequences = sequences.filter(
            (s) => s.actId === act.id || s.actName === act.name
          );

          return (
            <div
              key={act.id || act.name}
              id={`timeline-act-${(act.name || '').replace(/\s+/g, '-').toLowerCase()}`}
              className={`timeline-act-section ${isCollapsed ? 'collapsed' : ''}`}
              style={{ '--act-theme': act.color || '#00E5FF' }}
            >
              {/* Act Header */}
              <div className="timeline-act-header">
                <div className="act-header-left" onClick={() => toggleCollapseAct(act.id || act.name)}>
                  <button
                    className="act-collapse-toggle-btn"
                    title={isCollapsed ? 'Expand Act' : 'Collapse Act'}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCollapseAct(act.id || act.name);
                    }}
                  >
                    {isCollapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
                  </button>

                  <div className="act-title-block">
                    <div className="act-title-row">
                      <span className="act-name-badge" style={{ borderColor: act.color, color: act.color }}>
                        {act.name}
                      </span>
                      <h3 className="act-heading">{act.title || 'Untitled Act'}</h3>
                    </div>
                    {act.summary && (
                      <p className="act-summary-text">{act.summary}</p>
                    )}
                  </div>
                </div>

                <div className="act-header-right">
                  <span className="act-meta-pill">
                    Pages {start}–{end} ({totalPages} pp.)
                  </span>

                  <span className="act-meta-pill beats-count">
                    {actBeats.length} {actBeats.length === 1 ? 'Beat' : 'Beats'}
                  </span>

                  <button
                    className="act-action-btn"
                    onClick={() => onAddBeatToPage && onAddBeatToPage(act.name, start)}
                    title={`Add beat to ${act.name}`}
                  >
                    <Plus size={12} />
                    <span>Add Beat</span>
                  </button>

                  <button
                    className="act-action-btn settings-btn"
                    onClick={() => onEditAct && onEditAct(act)}
                    title="Edit Act Structure"
                  >
                    <Settings size={12} />
                  </button>
                </div>
              </div>

              {/* Collapsed Act Summary Bar */}
              {isCollapsed ? (
                <div
                  className="timeline-act-collapsed-preview"
                  onClick={() => toggleCollapseAct(act.id || act.name)}
                  title="Click to expand Act"
                >
                  <span>{act.name} is collapsed ({actBeats.length} beats across {totalPages} pages). Click to expand.</span>
                </div>
              ) : (
                <>
                  {/* Sequence Track (if any sequences defined) */}
                  {actSequences.length > 0 && (
                    <div className="timeline-sequence-track">
                      {actSequences.map((seq) => {
                        const seqStart = seq.startPage || start;
                        const seqEnd = seq.endPage || seqStart + 5;
                        const leftPercent = ((seqStart - start) / totalPages) * 100;
                        const widthPercent = ((seqEnd - seqStart + 1) / totalPages) * 100;

                        return (
                          <div
                            key={seq.id}
                            className="timeline-sequence-banner"
                            style={{
                              left: `${leftPercent}%`,
                              width: `${widthPercent}%`
                            }}
                            title={`${seq.name} (Pages ${seqStart}–${seqEnd}): ${seq.summary || ''}`}
                          >
                            <Layers size={11} />
                            <span>{seq.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Horizontal Page Columns Grid */}
                  <div className="timeline-pages-row">
                    {pageNumbers.map((pageNum) => {
                      // Filter beats that start on this page or span through it
                      const startingBeats = actBeats.filter((b) => b.pageStart === pageNum);
                      const passingBeats = actBeats.filter(
                        (b) => b.pageStart != null && b.pageStart < pageNum && b.pageEnd != null && b.pageEnd >= pageNum
                      );

                      // Check for structure markers on this page
                      const pageMarkers = structurePoints.filter((sp) => sp.page === pageNum);
                      const isCurrentActivePage = currentPage === pageNum;
                      const isTargetDrag = dragOverPage === pageNum;

                      return (
                        <div
                          key={pageNum}
                          id={`story-page-col-${pageNum}`}
                          className={`timeline-page-column ${isCurrentActivePage ? 'active-page-col' : ''} ${isTargetDrag ? 'drag-over-page' : ''}`}
                          onDragOver={(e) => handlePageDragOver(e, pageNum)}
                          onDragLeave={handlePageDragLeave}
                          onDrop={(e) => handlePageDrop(e, act.name, pageNum)}
                        >
                          {/* Structure Point Marker Pin (if on this page) */}
                          {pageMarkers.map((m) => (
                            <div
                              key={m.id}
                              className="timeline-structure-pin"
                              style={{ '--pin-color': m.color || '#F59E0B' }}
                              title={`${m.name}: ${m.description || ''}`}
                            >
                              <Flag size={10} />
                              <span>{m.name}</span>
                            </div>
                          ))}

                          {/* Column Header: Page Badge & + Add Beat */}
                          <div className="timeline-page-col-header">
                            <span className="timeline-page-number-badge">
                              Page {pageNum}
                            </span>

                            <button
                              className="timeline-page-add-btn"
                              onClick={() => onAddBeatToPage && onAddBeatToPage(act.name, pageNum)}
                              title={`Add beat to Page ${pageNum}`}
                            >
                              <Plus size={11} />
                            </button>
                          </div>

                          {/* Beats List for this Page */}
                          <div className="timeline-page-beats-stack">
                            {/* Spanning beats indicator if continuing from previous page */}
                            {passingBeats.map((pb) => (
                              <div
                                key={`passing-${pb._id || pb.id}`}
                                className="timeline-spanning-continuation-bar"
                                style={{ backgroundColor: pb.color || '#00E5FF' }}
                                title={`${pb.title} (Spanning from Page ${pb.pageStart} to ${pb.pageEnd})`}
                              >
                                <span>↳ {pb.title}</span>
                              </div>
                            ))}

                            {/* Starting beats on this page */}
                            {startingBeats.map((beat, bIdx) => (
                              <BeatCard
                                key={beat._id || beat.id || bIdx}
                                beat={beat}
                                index={bIdx}
                                isSelected={selectedBeatIds.includes(beat._id || beat.id)}
                                onSelect={onSelectBeat}
                                onEdit={onEditBeat}
                                onDuplicate={onDuplicateBeat}
                                onDelete={onDeleteBeat}
                                onOpenInScript={onOpenInScript}
                                onContextMenu={onContextMenu}
                                onResizeStart={handleResizeStart}
                                isTimeline={true}
                                zoomScale={zoomScale}
                              />
                            ))}

                            {/* Smart Empty Page Drop Target */}
                            {startingBeats.length === 0 && passingBeats.length === 0 && (
                              <div
                                className="timeline-empty-page-slot"
                                onClick={() => onAddBeatToPage && onAddBeatToPage(act.name, pageNum)}
                                title={`Click to add a beat to Page ${pageNum} or drop an idea here`}
                              >
                                <span className="empty-slot-plus">+</span>
                                <span className="empty-slot-hint">Add beat</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
