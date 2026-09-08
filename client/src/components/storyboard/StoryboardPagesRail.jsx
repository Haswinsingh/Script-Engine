import React, { useState } from 'react';
import {
  Plus, Trash2, Copy, ArrowUp, ArrowDown,
  MoreVertical, Edit2, Check, Film, Layers
} from 'lucide-react';

export const StoryboardPagesRail = ({
  pages = [],
  activePageId = null,
  activeShotIndex = 0,
  onSelectPage = () => {},
  onSelectShot = () => {},
  onAddPage = () => {},
  onAddShot = () => {},
  onDuplicatePage = () => {},
  onDeletePage = () => {},
  onMovePage = () => {},
  onRenamePage = () => {}
}) => {
  const [editingPageId, setEditingPageId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);

  const startRename = (page, e) => {
    e.stopPropagation();
    setEditingPageId(page.id);
    setEditingName(page.name || `PAGE ${pages.findIndex(p => p.id === page.id) + 1}`);
    setOpenMenuId(null);
  };

  const finishRename = (pageId) => {
    if (editingName.trim()) {
      onRenamePage(pageId, editingName.trim());
    }
    setEditingPageId(null);
  };

  return (
    <aside className="sb-pages-panel">
      {/* Header with Add Page and Add Shot */}
      <div className="sb-pages-panel-header">
        <span className="sb-pages-panel-title">BOARDS ({pages.length})</span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            className="sb-add-page-btn"
            onClick={onAddPage}
            title="Add New Storyboard Page"
          >
            <Plus size={13} /> Page
          </button>
          <button
            className="sb-add-page-btn"
            style={{ borderColor: 'rgba(168, 85, 247, 0.4)', color: '#A855F7' }}
            onClick={onAddShot}
            title="Add Shot to Active Page"
          >
            <Plus size={13} /> Shot
          </button>
        </div>
      </div>

      {/* Pages Scroll List */}
      <div className="sb-pages-scroll-list">
        {pages.map((page, idx) => {
          const isActive = page.id === activePageId;
          const shots = page.shots || page.frames || [{ id: 'shot_1' }];
          const currentShot = shots[isActive ? activeShotIndex : 0] || shots[0];

          return (
            <div
              key={page.id}
              className={`sb-page-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelectPage(page.id)}
            >
              {/* Card Header */}
              <div className="sb-page-card-header">
                {editingPageId === page.id ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, width: '100%' }} onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') finishRename(page.id);
                        if (e.key === 'Escape') setEditingPageId(null);
                      }}
                      autoFocus
                      style={{
                        background: '#0F172A',
                        border: '1px solid #00E5FF',
                        color: '#FFFFFF',
                        fontSize: '0.72rem',
                        padding: '2px 4px',
                        borderRadius: 3,
                        width: '80%'
                      }}
                    />
                    <button
                      onClick={() => finishRename(page.id)}
                      style={{ background: 'none', border: 'none', color: '#10B981', cursor: 'pointer', padding: 0 }}
                    >
                      <Check size={12} />
                    </button>
                  </div>
                ) : (
                  <span>{page.name || `PAGE ${idx + 1}`}</span>
                )}

                <div className="sb-page-card-actions">
                  <button
                    className="sb-page-action-icon-btn"
                    onClick={(e) => { e.stopPropagation(); onMovePage(idx, -1); }}
                    disabled={idx === 0}
                    title="Move Page Up"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    className="sb-page-action-icon-btn"
                    onClick={(e) => { e.stopPropagation(); onMovePage(idx, 1); }}
                    disabled={idx === pages.length - 1}
                    title="Move Page Down"
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    className="sb-page-action-icon-btn"
                    onClick={(e) => startRename(page, e)}
                    title="Rename Page"
                  >
                    <Edit2 size={12} />
                  </button>
                  <button
                    className="sb-page-action-icon-btn"
                    onClick={(e) => { e.stopPropagation(); onDuplicatePage(page.id); }}
                    title="Duplicate Page"
                  >
                    <Copy size={12} />
                  </button>
                  {pages.length > 1 && (
                    <button
                      className="sb-page-action-icon-btn delete"
                      onClick={(e) => { e.stopPropagation(); onDeletePage(page.id); }}
                      title="Delete Page"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Thumbnail Container */}
              <div className="sb-page-thumbnail-box">
                {currentShot?.previewUrl ? (
                  <img
                    src={currentShot.previewUrl}
                    alt={page.name}
                    className="sb-page-thumbnail-preview"
                  />
                ) : (
                  <div className="sb-page-thumbnail-placeholder">
                    <Film size={16} />
                    <span>{shots.length} {shots.length === 1 ? 'Shot' : 'Shots'}</span>
                  </div>
                )}
              </div>

              {/* Multi-Shot Strip under active page */}
              {isActive && shots.length > 1 && (
                <div className="sb-shots-strip" onClick={(e) => e.stopPropagation()}>
                  {shots.map((shot, sIdx) => (
                    <div
                      key={shot.id || sIdx}
                      className={`sb-shot-pill ${activeShotIndex === sIdx ? 'active' : ''}`}
                      onClick={() => onSelectShot(sIdx)}
                    >
                      Shot {sIdx + 1}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};
