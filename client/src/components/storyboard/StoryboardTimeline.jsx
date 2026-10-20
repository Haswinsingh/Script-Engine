import React, { useMemo } from 'react';
import { Clock, ChevronLeft, ChevronRight, Film, Video } from 'lucide-react';

export const StoryboardTimeline = ({
  pages = [],
  activePageId = null,
  activeShotIndex = 0,
  onSelectPage = () => {},
  onSelectShot = () => {}
}) => {
  // Flatten all shots across pages into a sequential list
  const sequence = useMemo(() => {
    const list = [];
    pages.forEach((page, pIdx) => {
      const shots = page.shots || page.frames || [];
      shots.forEach((shot, sIdx) => {
        list.push({
          pageId: page.id,
          pageName: page.name || `PAGE ${pIdx + 1}`,
          pageIndex: pIdx,
          shotIndex: sIdx,
          shotId: shot.id || `shot_${pIdx}_${sIdx}`,
          metadata: shot.metadata || {},
          previewUrl: shot.previewUrl || null,
          elementsCount: (shot.elements || []).length
        });
      });
    });
    return list;
  }, [pages]);

  // Current sequence index
  const activeSeqIndex = sequence.findIndex(
    item => item.pageId === activePageId && item.shotIndex === activeShotIndex
  );

  const handleJumpToSeq = (item) => {
    onSelectPage(item.pageId);
    onSelectShot(item.shotIndex);
  };

  const handlePrevShot = () => {
    if (activeSeqIndex > 0) {
      handleJumpToSeq(sequence[activeSeqIndex - 1]);
    }
  };

  const handleNextShot = () => {
    if (activeSeqIndex >= 0 && activeSeqIndex < sequence.length - 1) {
      handleJumpToSeq(sequence[activeSeqIndex + 1]);
    }
  };

  return (
    <div className="sb-timeline-manager-panel">
      {/* Header Info & Stepper */}
      <div className="sb-panel-section-header">
        <div className="sb-panel-shot-badge">
          <Clock size={13} className="text-cyan-400" />
          <span>SEQUENCE ({sequence.length} SHOTS)</span>
        </div>

        {/* Stepper buttons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="sb-page-action-icon-btn"
            disabled={activeSeqIndex <= 0}
            onClick={handlePrevShot}
            title="Previous Shot in Sequence"
          >
            <ChevronLeft size={13} />
          </button>
          <span className="text-[10px] font-mono text-slate-400 px-1">
            {activeSeqIndex >= 0 ? `${activeSeqIndex + 1} / ${sequence.length}` : '-'}
          </span>
          <button
            type="button"
            className="sb-page-action-icon-btn"
            disabled={activeSeqIndex >= sequence.length - 1}
            onClick={handleNextShot}
            title="Next Shot in Sequence"
          >
            <ChevronRight size={13} />
          </button>
        </div>
      </div>

      <div className="sb-panel-scrollable-content">
        {/* Timeline Sequence List */}
        <div className="sb-timeline-list">
          {sequence.map((item, seqIdx) => {
            const isCurrent = seqIdx === activeSeqIndex;
            const meta = item.metadata || {};
            const shotNum = meta.shot || `${item.shotIndex + 1}`;
            const shotType = meta.shotType || 'Medium Shot';
            const movement = meta.cameraMovement || 'Static';

            return (
              <div
                key={item.shotId || seqIdx}
                className={`sb-timeline-card ${isCurrent ? 'active' : ''}`}
                onClick={() => handleJumpToSeq(item)}
              >
                {/* Timeline connector dot and number */}
                <div className="sb-timeline-node">
                  <span className={`sb-timeline-dot ${isCurrent ? 'active' : ''}`} />
                  <span className="sb-timeline-seq-num">#{seqIdx + 1}</span>
                </div>

                {/* Card Content */}
                <div className="sb-timeline-card-body">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-xs text-slate-200">
                        {item.pageName} · SHOT {shotNum}
                      </span>
                      {meta.scene && (
                        <span className="sb-meta-chip text-[9px] text-purple-400">
                          SC. {meta.scene}
                        </span>
                      )}
                    </div>
                    {isCurrent && (
                      <span className="sb-badge-active">CURRENT</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400">
                    <Video size={10} className="text-cyan-400" />
                    <span>{shotType}</span>
                    <span>·</span>
                    <span>{movement}</span>
                  </div>

                  {meta.action ? (
                    <p className="sb-timeline-action-text truncate text-[11px] text-slate-400 mt-1">
                      {meta.action}
                    </p>
                  ) : (
                    <p className="text-[10px] text-slate-600 italic mt-0.5">
                      No action description
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
