import React from 'react';
import { Film, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';

export const SceneTreeNav = ({ scenes, onSelectScene, onCreateScene, onDeleteScene }) => {
  return (
    <div className="scene-tree-nav">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#00f2fe', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Film size={14} /> Scene Navigator ({scenes.length})
        </div>
        <button
          onClick={onCreateScene}
          className="control-btn"
          style={{ padding: '4px 8px', fontSize: '0.7rem' }}
        >
          <Plus size={12} /> Add Scene
        </button>
      </div>

      <div className="scene-tree-list">
        {scenes.length === 0 ? (
          <div style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic', padding: 8 }}>
            No scenes defined yet. Click "Add Scene" above.
          </div>
        ) : (
          scenes.map((scene, idx) => (
            <div
              key={scene._id || idx}
              onClick={() => onSelectScene(scene)}
              className="scene-tree-item"
            >
              <span className="scene-num">{scene.sceneNumber || idx + 1}</span>
              <span className="scene-title">{scene.heading || 'UNTITLED SCENE'}</span>
              {onDeleteScene && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteScene(scene._id);
                  }}
                  className="scene-del-btn"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
