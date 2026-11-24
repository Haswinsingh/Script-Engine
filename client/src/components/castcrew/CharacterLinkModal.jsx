import React, { useState, useEffect } from 'react';
import { X, Link as LinkIcon, User, Film, Sparkles, Check, AlertCircle } from 'lucide-react';

export const CharacterLinkModal = ({
  isOpen,
  onClose,
  onSave,
  person = null,
  characters = []
}) => {
  const [selectedCharacterId, setSelectedCharacterId] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [characterType, setCharacterType] = useState('Lead');
  const [actingCategory, setActingCategory] = useState('Lead Actor');
  const [customRole, setCustomRole] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (person && isOpen) {
      setCharacterName(person.characterName || '');
      setCharacterType(person.characterType || 'Lead');
      setActingCategory(person.actingCategory || 'Lead Actor');

      if (person.characterId) {
        setSelectedCharacterId(person.characterId);
      } else if (person.characterName && characters.length > 0) {
        const match = characters.find(
          (c) => c.name?.toLowerCase() === person.characterName?.toLowerCase()
        );
        if (match) setSelectedCharacterId(match._id || match.id);
      }
    }
    setError('');
  }, [person, isOpen, characters]);

  if (!isOpen || !person) return null;

  const handleSelectCharacter = (e) => {
    const charId = e.target.value;
    setSelectedCharacterId(charId);
    if (charId === 'custom') {
      setCustomRole(true);
      setCharacterName('');
    } else {
      setCustomRole(false);
      const found = characters.find((c) => (c._id || c.id) === charId);
      if (found) {
        setCharacterName(found.name);
        if (found.role) setCharacterType(found.role);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!characterName.trim()) {
      setError('Please select or specify a character name');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await onSave({
        personId: person._id,
        characterId: selectedCharacterId && selectedCharacterId !== 'custom' ? selectedCharacterId : null,
        characterName: characterName.trim(),
        characterType,
        actingCategory
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to link character');
    } finally {
      setSaving(false);
    }
  };

  const selectedCharObj = characters.find((c) => (c._id || c.id) === selectedCharacterId);

  return (
    <div className="catalog-modal-overlay" onClick={onClose}>
      <div className="catalog-modal-content" style={{ width: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="catalog-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'rgba(168, 85, 247, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#C084FC'
              }}
            >
              <LinkIcon size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-main)' }}>
                Link Screenplay Character
              </h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Cast actor <strong style={{ color: 'var(--color-cyan, #00E5FF)' }}>{person.name}</strong> as a screenplay role
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="catalog-modal-body">
            {error && (
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 8,
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#EF4444',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 16
                }}
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* Character Selection */}
            <div className="catalog-form-group">
              <label className="catalog-label">Select Screenplay Character</label>
              <select
                value={customRole ? 'custom' : selectedCharacterId}
                onChange={handleSelectCharacter}
                className="catalog-select"
              >
                <option value="">-- Choose Character from Screenplay --</option>
                {characters.map((char) => (
                  <option key={char._id || char.id} value={char._id || char.id}>
                    {char.name} {char.role ? `(${char.role})` : ''} {char.scenes?.length ? `• ${char.scenes.length} Scenes` : ''}
                  </option>
                ))}
                <option value="custom">+ Type Custom / Unscripted Role...</option>
              </select>
            </div>

            {/* If custom or typed name */}
            {(customRole || characters.length === 0) && (
              <div className="catalog-form-group">
                <label className="catalog-label">Character Name *</label>
                <input
                  type="text"
                  placeholder="e.g. KAI, COMMANDER VANE, DETECTIVE REED"
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value.toUpperCase())}
                  className="catalog-input"
                  required
                />
              </div>
            )}

            {/* Character Info Card */}
            {selectedCharObj && !customRole && (
              <div
                style={{
                  padding: '12px 16px',
                  background: 'rgba(0, 229, 255, 0.05)',
                  border: '1px solid rgba(0, 229, 255, 0.2)',
                  borderRadius: 10,
                  marginBottom: 16
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontWeight: 700, color: 'var(--color-cyan, #00E5FF)', fontSize: '0.95rem' }}>
                    {selectedCharObj.name}
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {selectedCharObj.scenes?.length || 0} Scenes • {selectedCharObj.dialogueCount || 0} Lines
                  </span>
                </div>
                {selectedCharObj.description && (
                  <p style={{ margin: '6px 0 0 0', fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                    {selectedCharObj.description}
                  </p>
                )}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="catalog-form-group">
                <label className="catalog-label">Character Hierarchy</label>
                <select
                  value={characterType}
                  onChange={(e) => setCharacterType(e.target.value)}
                  className="catalog-select"
                >
                  <option value="Lead">Lead Character</option>
                  <option value="Supporting">Supporting Character</option>
                  <option value="Minor">Minor Role</option>
                  <option value="Cameo">Cameo</option>
                  <option value="Extra">Extra / Background</option>
                  <option value="Voice">Voice / Off-Screen</option>
                </select>
              </div>

              <div className="catalog-form-group">
                <label className="catalog-label">Acting Category</label>
                <select
                  value={actingCategory}
                  onChange={(e) => setActingCategory(e.target.value)}
                  className="catalog-select"
                >
                  <option value="Lead Actor">Lead Actor</option>
                  <option value="Supporting Actor">Supporting Actor</option>
                  <option value="Character Actor">Character Actor</option>
                  <option value="Stunt Performer">Stunt Performer</option>
                  <option value="Background Artist">Background Artist</option>
                  <option value="Extra">Extra</option>
                  <option value="Voice Artist">Voice Artist</option>
                </select>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginTop: 6,
                padding: '10px 14px',
                background: 'rgba(168, 85, 247, 0.08)',
                borderRadius: 8,
                fontSize: '0.8rem',
                color: '#C084FC'
              }}
            >
              <Sparkles size={16} />
              <span>
                "Played By" relationship will be synced across the Screenplay Editor, Call Sheets, and Cast List reports.
              </span>
            </div>
          </div>

          <div className="catalog-modal-footer">
            <button type="button" className="catalog-btn secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="catalog-btn primary" disabled={saving}>
              {saving ? 'Linking...' : 'Confirm Character Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

