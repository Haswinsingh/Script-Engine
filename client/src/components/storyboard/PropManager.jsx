import React, { useState, useMemo } from 'react';
import { Package, Plus, X, Check } from 'lucide-react';

const COMMON_PROP_PRESETS = [
  'Smartphone',
  'Firearm / Weapon',
  'Briefcase',
  'Car Keys',
  'Laptop',
  'Classified Folder',
  'Flashlight',
  'Coffee Mug',
  'Backpack',
  'Medical Kit',
  'Access Keycard',
  'Glasses'
];

export const PropManager = ({
  pages = [],
  activeMetadata = {},
  onChangeMetadata = () => {}
}) => {
  const [newPropInput, setNewPropInput] = useState('');

  // Parsed props for active shot
  const activePropsList = useMemo(() => {
    const raw = activeMetadata.props || '';
    return raw
      .split(',')
      .map(p => p.trim())
      .filter(Boolean);
  }, [activeMetadata.props]);

  // Aggregate all props used across all shots in the storyboard
  const allUsedProps = useMemo(() => {
    const set = new Set();
    pages.forEach(p => {
      const shots = p.shots || p.frames || [];
      shots.forEach(s => {
        const raw = s.metadata?.props || '';
        raw.split(',').forEach(pr => {
          const trimmed = pr.trim();
          if (trimmed) set.add(trimmed);
        });
      });
    });
    return Array.from(set);
  }, [pages]);

  const updatePropsInShot = (propArray) => {
    onChangeMetadata({
      ...activeMetadata,
      props: propArray.join(', ')
    });
  };

  const handleAddProp = (propName) => {
    const trimmed = propName.trim();
    if (!trimmed) return;
    if (!activePropsList.includes(trimmed)) {
      updatePropsInShot([...activePropsList, trimmed]);
    }
    setNewPropInput('');
  };

  const handleRemoveProp = (propToRemove) => {
    updatePropsInShot(activePropsList.filter(p => p !== propToRemove));
  };

  const handleToggleProp = (propName) => {
    if (activePropsList.includes(propName)) {
      handleRemoveProp(propName);
    } else {
      handleAddProp(propName);
    }
  };

  const handleSubmitNew = (e) => {
    e.preventDefault();
    handleAddProp(newPropInput);
  };

  return (
    <div className="sb-prop-manager-panel">
      {/* Header Info */}
      <div className="sb-panel-section-header">
        <div className="sb-panel-shot-badge">
          <Package size={13} className="text-cyan-400" />
          <span>SHOT {activeMetadata.shot || '1'} PROPS & ASSETS</span>
        </div>
      </div>

      <div className="sb-panel-scrollable-content">
        {/* Props in Current Shot */}
        <div className="sb-form-group">
          <label className="sb-form-label">
            PROPS IN THIS SHOT ({activePropsList.length})
          </label>
          {activePropsList.length === 0 ? (
            <div className="sb-empty-state-hint">
              No props tagged for this shot yet.
            </div>
          ) : (
            <div className="sb-tag-chips-wrap">
              {activePropsList.map(prop => (
                <span key={prop} className="sb-tag-chip active">
                  <Package size={11} className="text-cyan-300" />
                  <span>{prop}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveProp(prop)}
                    className="sb-tag-chip-remove"
                    title={`Remove ${prop} from shot`}
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Add Prop Input */}
        <form onSubmit={handleSubmitNew} className="sb-form-group mt-3">
          <label className="sb-form-label">ADD PROP TO SHOT</label>
          <div className="flex gap-2">
            <input
              type="text"
              className="sb-form-input"
              value={newPropInput}
              onChange={(e) => setNewPropInput(e.target.value)}
              placeholder="e.g. Vintage Revolver, Envelope..."
            />
            <button
              type="submit"
              className="sb-btn-cyan-compact"
              disabled={!newPropInput.trim()}
              title="Add Prop"
            >
              <Plus size={14} />
            </button>
          </div>
        </form>

        {/* Quick Prop Presets */}
        <div className="sb-form-group mt-4">
          <label className="sb-form-label mb-2">
            COMMON PROP PRESETS
          </label>
          <div className="sb-pill-grid">
            {COMMON_PROP_PRESETS.map(preset => {
              const isTagged = activePropsList.includes(preset);
              return (
                <button
                  key={preset}
                  type="button"
                  className={`sb-option-pill ${isTagged ? 'active' : ''}`}
                  onClick={() => handleToggleProp(preset)}
                >
                  {isTagged && <Check size={11} className="mr-1 text-cyan-300" />}
                  <span>{preset}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Storyboard-Used Props */}
        {allUsedProps.length > 0 && (
          <div className="sb-form-group mt-4">
            <label className="sb-form-label mb-2">
              USED IN OTHER SHOTS ({allUsedProps.length})
            </label>
            <div className="sb-pill-grid">
              {allUsedProps.map(prop => {
                const isTagged = activePropsList.includes(prop);
                return (
                  <button
                    key={prop}
                    type="button"
                    className={`sb-option-pill ${isTagged ? 'active' : ''}`}
                    onClick={() => handleToggleProp(prop)}
                  >
                    {isTagged && <Check size={11} className="mr-1 text-cyan-300" />}
                    <span>{prop}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
