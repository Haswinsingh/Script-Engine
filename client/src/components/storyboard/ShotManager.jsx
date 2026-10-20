import React from 'react';
import { Focus, Plus, Copy, Trash2, ArrowUp, ArrowDown, RefreshCw, Check, Film } from 'lucide-react';

export const ShotManager = ({
  pages = [],
  activePageId = null,
  activeShotIndex = 0,
  activePage = null,
  onSelectShot = () => {},
  onAddShot = () => {},
  onDuplicateShot = () => {},
  onDeleteShot = () => {},
  onMoveShot = () => {},
  onClearShot = () => {},
  onChangeMetadata = () => {},
  activeMetadata = {}
}) => {
  const shots = activePage?.shots || [];

  const handleUpdateShotNumber = (idx, newNum) => {
    if (idx === activeShotIndex) {
      onChangeMetadata({ ...activeMetadata, shot: newNum });
    }
  };

  return (
    <div className="sb-shot-manager-panel">
      {/* Header Info */}
      <div className="sb-panel-section-header">
        <div className="sb-panel-shot-badge">
          <Focus size={13} className="text-cyan-400" />
          <span>{activePage?.name || 'PAGE 1'} SHOTS ({shots.length})</span>
        </div>

        <button
          type="button"
          className="sb-btn-cyan-compact"
          onClick={onAddShot}
          title="Add New Shot to Current Page"
        >
          <Plus size={13} />
          <span>Shot</span>
        </button>
      </div>

      <div className="sb-panel-scrollable-content">
        {/* Quick Shot Operations Bar */}
        <div className="sb-quick-actions-bar">
          <button
            type="button"
            className="sb-quick-action-btn"
            onClick={onDuplicateShot}
            title="Duplicate Active Shot"
          >
            <Copy size={12} />
            <span>Duplicate</span>
          </button>
          <button
            type="button"
            className="sb-quick-action-btn"
            onClick={onClearShot}
            title="Clear Active Shot Drawing"
          >
            <RefreshCw size={12} />
            <span>Clear Drawing</span>
          </button>
        </div>

        {/* Shots List */}
        <div className="sb-items-list mt-3">
          {shots.map((shot, idx) => {
            const isActive = idx === activeShotIndex;
            const meta = shot.metadata || {};
            const shotNum = meta.shot || `${idx + 1}`;
            const shotType = meta.shotType || 'Medium Shot';
            const movement = meta.cameraMovement || 'Static';

            return (
              <div
                key={shot.id || idx}
                className={`sb-shot-card-item ${isActive ? 'active' : ''}`}
                onClick={() => onSelectShot(idx)}
              >
                {/* Header row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="sb-shot-index-pill font-mono">
                      #{idx + 1}
                    </span>
                    <span className="font-semibold text-xs text-slate-200">
                      SHOT {shotNum}
                    </span>
                    {isActive && (
                      <span className="sb-badge-active">ACTIVE</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    {onMoveShot && (
                      <>
                        <button
                          type="button"
                          className="sb-page-action-icon-btn"
                          disabled={idx === 0}
                          onClick={() => onMoveShot(idx, -1)}
                          title="Move Shot Up"
                        >
                          <ArrowUp size={11} />
                        </button>
                        <button
                          type="button"
                          className="sb-page-action-icon-btn"
                          disabled={idx === shots.length - 1}
                          onClick={() => onMoveShot(idx, 1)}
                          title="Move Shot Down"
                        >
                          <ArrowDown size={11} />
                        </button>
                      </>
                    )}
                    {shots.length > 1 && onDeleteShot && (
                      <button
                        type="button"
                        className="sb-page-action-icon-btn delete"
                        onClick={() => onDeleteShot(idx)}
                        title="Delete Shot"
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Badges / metadata */}
                <div className="flex items-center flex-wrap gap-1 mt-2">
                  <span className="sb-meta-chip text-[10px]">
                    {shotType}
                  </span>
                  <span className="sb-meta-chip text-[10px] text-cyan-400">
                    {movement}
                  </span>
                  {meta.scene && (
                    <span className="sb-meta-chip text-[10px] text-purple-400">
                      SC. {meta.scene}
                    </span>
                  )}
                  {meta.lens && (
                    <span className="sb-meta-chip text-[10px] text-slate-400">
                      {meta.lens.split(' ')[0]}
                    </span>
                  )}
                </div>

                {/* Action summary preview */}
                {meta.action ? (
                  <p className="sb-shot-card-action-text truncate text-[11px] text-slate-400 mt-2">
                    {meta.action}
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-600 italic mt-1">
                    No action description
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
