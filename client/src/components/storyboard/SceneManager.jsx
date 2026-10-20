import React, { useState, useMemo } from 'react';
import { Clapperboard, Plus, ChevronRight, Film, Check } from 'lucide-react';

export const SceneManager = ({
  pages = [],
  activeMetadata = {},
  onChangeMetadata = () => {},
  onSelectPage = () => {},
  onSelectShot = () => {},
  projectScenes = []
}) => {
  const [newSceneInput, setNewSceneInput] = useState('');

  // Extract all unique scenes across pages and shots
  const sceneSummary = useMemo(() => {
    const map = new Map();

    pages.forEach((page) => {
      const shots = page.shots || page.frames || [];
      shots.forEach((shot, shotIdx) => {
        const scName = shot.metadata?.scene || 'Unassigned';
        if (!map.has(scName)) {
          map.set(scName, {
            name: scName,
            shotsCount: 0,
            location: shot.metadata?.location || '',
            firstPageId: page.id,
            firstShotIdx: shotIdx
          });
        }
        const entry = map.get(scName);
        entry.shotsCount += 1;
        if (!entry.location && shot.metadata?.location) {
          entry.location = shot.metadata.location;
        }
      });
    });

    // Merge in any project scenes that aren't yet in storyboard
    projectScenes.forEach((ps, idx) => {
      const scName = ps.sceneNumber || ps.heading || `SCENE ${idx + 1}`;
      if (!map.has(scName)) {
        map.set(scName, {
          name: scName,
          shotsCount: 0,
          location: ps.location || ps.heading || '',
          firstPageId: null,
          firstShotIdx: 0,
          fromScript: true
        });
      }
    });

    return Array.from(map.values());
  }, [pages, projectScenes]);

  const currentScene = activeMetadata.scene || '';

  const handleSetCurrentScene = (sceneName) => {
    onChangeMetadata({ ...activeMetadata, scene: sceneName });
  };

  const handleAddNewScene = (e) => {
    e.preventDefault();
    if (newSceneInput.trim()) {
      handleSetCurrentScene(newSceneInput.trim());
      setNewSceneInput('');
    }
  };

  const handleJumpToScene = (item) => {
    if (item.firstPageId) {
      onSelectPage(item.firstPageId);
      onSelectShot(item.firstShotIdx || 0);
    }
  };

  return (
    <div className="sb-scene-manager-panel">
      {/* Active Shot Scene Indicator & Fast Editor */}
      <div className="sb-panel-section-header">
        <div className="sb-panel-shot-badge">
          <Clapperboard size={13} className="text-cyan-400" />
          <span>ACTIVE SHOT SCENE</span>
        </div>
      </div>

      <div className="sb-panel-scrollable-content">
        <div className="sb-form-group">
          <label className="sb-form-label">ASSIGNED SCENE</label>
          <div className="flex gap-2">
            <input
              type="text"
              className="sb-form-input"
              value={currentScene}
              onChange={(e) => handleSetCurrentScene(e.target.value)}
              placeholder="e.g. 1A or SCENE 3"
            />
          </div>
        </div>

        {/* Quick Add Scene Form */}
        <form onSubmit={handleAddNewScene} className="sb-form-group mt-3">
          <label className="sb-form-label">CREATE NEW SCENE</label>
          <div className="flex gap-2">
            <input
              type="text"
              className="sb-form-input"
              value={newSceneInput}
              onChange={(e) => setNewSceneInput(e.target.value)}
              placeholder="Enter Scene # (e.g. 2B)"
            />
            <button
              type="submit"
              className="sb-btn-cyan-compact"
              disabled={!newSceneInput.trim()}
              title="Add Scene"
            >
              <Plus size={14} />
            </button>
          </div>
        </form>

        {/* Scene List */}
        <div className="sb-form-group mt-4">
          <div className="flex items-center justify-between mb-2">
            <label className="sb-form-label mb-0">STORYBOARD SCENES ({sceneSummary.length})</label>
            <span className="text-[10px] text-slate-500 font-mono">Click to jump / assign</span>
          </div>

          <div className="sb-items-list">
            {sceneSummary.map((item) => {
              const isCurrent = item.name === currentScene;

              return (
                <div
                  key={item.name}
                  className={`sb-scene-card-item ${isCurrent ? 'active' : ''}`}
                >
                  <div
                    className="sb-scene-card-info"
                    onClick={() => item.firstPageId ? handleJumpToScene(item) : handleSetCurrentScene(item.name)}
                    title={item.firstPageId ? `Jump to Scene ${item.name}` : `Assign to Scene ${item.name}`}
                  >
                    <div className="flex items-center gap-2">
                      <Clapperboard size={14} className={isCurrent ? 'text-cyan-400' : 'text-slate-400'} />
                      <span className="font-semibold text-xs text-slate-200">{item.name}</span>
                      {isCurrent && (
                        <span className="sb-badge-active">ACTIVE</span>
                      )}
                    </div>
                    {item.location && (
                      <div className="sb-scene-card-location truncate text-[11px] text-slate-400 mt-1">
                        {item.location}
                      </div>
                    )}
                    <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                      <Film size={10} />
                      <span>{item.shotsCount} {item.shotsCount === 1 ? 'shot' : 'shots'}</span>
                      {item.fromScript && <span className="text-purple-400 ml-1">· Script</span>}
                    </div>
                  </div>

                  <div className="sb-scene-card-actions">
                    {!isCurrent && (
                      <button
                        type="button"
                        className="sb-action-tag-btn"
                        onClick={() => handleSetCurrentScene(item.name)}
                        title="Assign Active Shot to this Scene"
                      >
                        <Check size={11} /> Assign
                      </button>
                    )}
                    {item.firstPageId && (
                      <button
                        type="button"
                        className="sb-icon-round-btn"
                        onClick={() => handleJumpToScene(item)}
                        title="Jump to this Scene's Shots"
                      >
                        <ChevronRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
