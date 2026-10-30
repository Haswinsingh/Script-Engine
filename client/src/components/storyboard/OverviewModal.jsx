import React from 'react';
import { X, Grid, Film, Copy, Trash2, ArrowRight } from 'lucide-react';

export const OverviewModal = ({
  isOpen = false,
  onClose = () => {},
  pages = [],
  activePageId = null,
  activeShotIndex = 0,
  onSelectFrame = () => {},
  onDuplicatePage = () => {},
  onDeletePage = () => {}
}) => {
  if (!isOpen) return null;

  return (
    <div className="sb-modal-backdrop" onClick={onClose}>
      <div className="sb-modal-container" style={{ width: '960px', height: '80vh' }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="sb-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Grid size={18} color="#00E5FF" />
            <span>Sequence Overview — All Storyboard Boards & Shots</span>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="sb-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {pages.map((page, pIdx) => {
            const shots = page.shots || page.frames || [{ id: 'shot_1' }];

            return (
              <div key={page.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* Page Title & Controls */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid rgba(255,255,255,0.08)',
                  paddingBottom: 6
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: 'var(--color-cyan, #0284C7)', fontWeight: 700, fontSize: '0.84rem' }}>
                      {page.name || `PAGE ${pIdx + 1}`}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: '#64748B' }}>
                      ({shots.length} {shots.length === 1 ? 'Shot' : 'Shots'})
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className="sb-tool-btn"
                      style={{ height: 26, padding: '0 8px', fontSize: '0.7rem' }}
                      onClick={() => onDuplicatePage(page.id)}
                    >
                      <Copy size={12} /> Duplicate Page
                    </button>
                    {pages.length > 1 && (
                      <button
                        className="sb-tool-btn"
                        style={{ height: 26, padding: '0 8px', fontSize: '0.7rem', color: '#EF4444' }}
                        onClick={() => onDeletePage(page.id)}
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    )}
                  </div>
                </div>

                {/* Shots Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                  {shots.map((shot, sIdx) => {
                    const isCurrent = page.id === activePageId && activeShotIndex === sIdx;
                    const meta = shot.metadata || {};

                    return (
                      <div
                        key={shot.id || sIdx}
                        onClick={() => {
                          onSelectFrame(page.id, sIdx);
                          onClose();
                        }}
                        style={{
                          background: 'var(--bg-card, #FFFFFF)',
                          border: isCurrent ? '2px solid var(--color-cyan, #0284C7)' : '1px solid var(--border-subtle, rgba(15,23,42,0.1))',
                          borderRadius: 6,
                          overflow: 'hidden',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          boxShadow: isCurrent ? '0 0 14px rgba(0,229,255,0.2)' : 'none'
                        }}
                      >
                        {/* Thumbnail */}
                        <div style={{
                          width: '100%',
                          aspectRatio: '16/9',
                          background: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {shot.previewUrl ? (
                            <img src={shot.previewUrl} alt={`Shot ${sIdx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                          ) : (
                            <Film size={20} color="#94A3B8" />
                          )}
                        </div>

                        {/* Metadata Details */}
                        <div style={{ padding: '8px 10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontWeight: 600 }}>
                            <span style={{ color: 'var(--color-cyan, #0284C7)' }}>Shot {sIdx + 1}</span>
                            <span style={{ color: 'var(--text-muted, #475569)' }}>{meta.shotType || 'Medium Shot'}</span>
                          </div>
                          {meta.location && (
                            <div style={{ fontSize: '0.65rem', color: '#64748B', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {meta.location}
                            </div>
                          )}
                          {meta.action && (
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary, #334155)', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              "{meta.action}"
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
