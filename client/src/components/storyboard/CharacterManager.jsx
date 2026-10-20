import React, { useState, useMemo } from 'react';
import { Users, Plus, X, Check, UserCheck } from 'lucide-react';

export const CharacterManager = ({
  pages = [],
  activeMetadata = {},
  onChangeMetadata = () => {},
  projectCharacters = []
}) => {
  const [newCharInput, setNewCharInput] = useState('');

  // Parsed list of characters in active shot
  const activeCharList = useMemo(() => {
    const raw = activeMetadata.characters || '';
    return raw
      .split(',')
      .map(c => c.trim())
      .filter(Boolean);
  }, [activeMetadata.characters]);

  // Aggregate all unique characters found across the entire storyboard + project characters
  const allCharacters = useMemo(() => {
    const set = new Set();

    // From project characters
    projectCharacters.forEach(pc => {
      const name = pc.name || pc.characterName;
      if (name) set.add(name.trim());
    });

    // From storyboard shots
    pages.forEach(p => {
      const shots = p.shots || p.frames || [];
      shots.forEach(s => {
        const raw = s.metadata?.characters || '';
        raw.split(',').forEach(c => {
          const trimmed = c.trim();
          if (trimmed) set.add(trimmed);
        });
      });
    });

    return Array.from(set);
  }, [pages, projectCharacters]);

  const updateCharactersInShot = (charArray) => {
    onChangeMetadata({
      ...activeMetadata,
      characters: charArray.join(', ')
    });
  };

  const handleAddCharacter = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (!activeCharList.includes(trimmed)) {
      updateCharactersInShot([...activeCharList, trimmed]);
    }
    setNewCharInput('');
  };

  const handleRemoveCharacter = (nameToRemove) => {
    updateCharactersInShot(activeCharList.filter(c => c !== nameToRemove));
  };

  const handleToggleCharacter = (charName) => {
    if (activeCharList.includes(charName)) {
      handleRemoveCharacter(charName);
    } else {
      handleAddCharacter(charName);
    }
  };

  const handleSubmitNew = (e) => {
    e.preventDefault();
    handleAddCharacter(newCharInput);
  };

  return (
    <div className="sb-character-manager-panel">
      {/* Header Info */}
      <div className="sb-panel-section-header">
        <div className="sb-panel-shot-badge">
          <Users size={13} className="text-cyan-400" />
          <span>SHOT {activeMetadata.shot || '1'} CHARACTERS</span>
        </div>
      </div>

      <div className="sb-panel-scrollable-content">
        {/* Characters in Current Shot */}
        <div className="sb-form-group">
          <label className="sb-form-label">
            IN THIS SHOT ({activeCharList.length})
          </label>
          {activeCharList.length === 0 ? (
            <div className="sb-empty-state-hint">
              No characters assigned to this shot yet.
            </div>
          ) : (
            <div className="sb-tag-chips-wrap">
              {activeCharList.map(char => (
                <span key={char} className="sb-tag-chip active">
                  <UserCheck size={11} className="text-cyan-300" />
                  <span>{char}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCharacter(char)}
                    className="sb-tag-chip-remove"
                    title={`Remove ${char} from shot`}
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Add Character Input */}
        <form onSubmit={handleSubmitNew} className="sb-form-group mt-3">
          <label className="sb-form-label">ADD CHARACTER TO SHOT</label>
          <div className="flex gap-2">
            <input
              type="text"
              className="sb-form-input"
              value={newCharInput}
              onChange={(e) => setNewCharInput(e.target.value)}
              placeholder="e.g. Arthur, Elena..."
            />
            <button
              type="submit"
              className="sb-btn-cyan-compact"
              disabled={!newCharInput.trim()}
              title="Add Character"
            >
              <Plus size={14} />
            </button>
          </div>
        </form>

        {/* All Available Characters in Project / Storyboard */}
        <div className="sb-form-group mt-4">
          <div className="flex items-center justify-between mb-2">
            <label className="sb-form-label mb-0">
              AVAILABLE CHARACTERS ({allCharacters.length})
            </label>
            <span className="text-[10px] text-slate-500 font-mono">Click to tag</span>
          </div>

          {allCharacters.length === 0 ? (
            <div className="sb-empty-state-hint">
              Characters created in Script or Storyboard will appear here.
            </div>
          ) : (
            <div className="sb-pill-grid">
              {allCharacters.map(char => {
                const isTagged = activeCharList.includes(char);
                return (
                  <button
                    key={char}
                    type="button"
                    className={`sb-option-pill ${isTagged ? 'active' : ''}`}
                    onClick={() => handleToggleCharacter(char)}
                  >
                    {isTagged && <Check size={11} className="mr-1 text-cyan-300" />}
                    <span>{char}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
