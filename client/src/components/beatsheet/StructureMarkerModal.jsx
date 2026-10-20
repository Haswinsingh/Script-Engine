import React, { useState, useMemo } from 'react';
import {
  X,
  Flag,
  Plus,
  Trash2,
  AlertCircle
} from 'lucide-react';

const MILESTONE_COLORS = [
  { id: 'cyan', hex: '#00D9FF', label: 'Cyan' },
  { id: 'blue', hex: '#4285FF', label: 'Blue' },
  { id: 'purple', hex: '#8257FF', label: 'Purple' },
  { id: 'pink', hex: '#FF4DA6', label: 'Pink' },
  { id: 'amber', hex: '#FFB547', label: 'Amber' },
  { id: 'green', hex: '#20D6A1', label: 'Green' }
];

const STANDARD_TENTPOLES = [
  { name: 'Opening Image', page: 1, color: '#00D9FF' },
  { name: 'Inciting Incident', page: 12, color: '#FFB547' },
  { name: 'Break into Act II', page: 27, color: '#4285FF' },
  { name: 'Midpoint', page: 55, color: '#8257FF' },
  { name: 'All Is Lost', page: 75, color: '#FF647C' },
  { name: 'Break into Act III', page: 85, color: '#20D6A1' },
  { name: 'Climax', page: 100, color: '#FF4DA6' },
  { name: 'Closing Image', page: 108, color: '#00D9FF' }
];

export const StructureMarkerModal = ({
  isOpen,
  onClose,
  structurePoints = [],
  onSaveStructurePoints
}) => {
  const [markers, setMarkers] = useState(() => JSON.parse(JSON.stringify(structurePoints)));
  const [newName, setNewName] = useState('');
  const [newPage, setNewPage] = useState('55');
  const [newColor, setNewColor] = useState('#FFB547');
  const [formError, setFormError] = useState('');

  // Sort markers chronologically by page number
  const sortedMarkers = useMemo(() => {
    return [...markers].sort((a, b) => (Number(a.page) || 0) - (Number(b.page) || 0));
  }, [markers]);

  if (!isOpen) return null;

  const handleAddMarker = (e) => {
    if (e) e.preventDefault();

    if (!newName.trim()) {
      setFormError('Milestone name is required.');
      return;
    }

    const pageNum = parseInt(newPage, 10);
    if (isNaN(pageNum) || pageNum < 1) {
      setFormError('Page number must be at least 1.');
      return;
    }

    setFormError('');

    const item = {
      id: 'sp-' + Date.now(),
      name: newName.trim(),
      page: pageNum,
      color: newColor,
      description: ''
    };

    setMarkers([...markers, item]);
    setNewName('');
    setNewPage('');
  };

  const handleQuickAddTentpole = (tentpole) => {
    setNewName(tentpole.name);
    setNewPage(String(tentpole.page));
    setNewColor(tentpole.color);
    setFormError('');
  };

  const handleRemoveMarker = (id) => {
    setMarkers(markers.filter((m) => m.id !== id));
  };

  const handleSave = () => {
    onSaveStructurePoints(sortedMarkers);
    onClose();
  };

  return (
    <div className="beat-modal-backdrop" onClick={onClose}>
      <div className="beat-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="beat-modal-header">
          <div className="modal-header-title-block">
            <div className="modal-header-icon-badge amber">
              <Flag size={18} />
            </div>
            <div>
              <h3 className="beat-modal-title">Story Structure Markers</h3>
              <p className="modal-header-subtitle">
                Add key narrative milestones to guide pacing and track your story's progression.
              </p>
            </div>
          </div>
          <button type="button" className="beat-modal-close-btn" onClick={onClose} title="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="act-modal-body">
          {/* Quick-add suggestions banner */}
          <div className="milestones-suggest-row">
            <span className="section-small-label">QUICK SUGGESTIONS:</span>
            <div className="milestone-chips-scroll">
              {STANDARD_TENTPOLES.map((tp, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="milestone-quick-chip"
                  onClick={() => handleQuickAddTentpole(tp)}
                  title={`Quick-fill ${tp.name} (p.${tp.page})`}
                >
                  <span className="chip-dot" style={{ backgroundColor: tp.color }} />
                  <span>{tp.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Creation Form */}
          <div className="marker-creator-card">
            {formError && (
              <div className="sequence-form-error" style={{ marginBottom: 8 }}>
                <AlertCircle size={14} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddMarker} className="marker-form-row">
              <div className="marker-field-col flex-2">
                <label className="sequence-field-label">MILESTONE NAME *</label>
                <input
                  type="text"
                  className="input-field marker-input"
                  placeholder="e.g. Midpoint, Inciting Incident"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    if (formError) setFormError('');
                  }}
                />
              </div>

              <div className="marker-field-col width-85">
                <label className="sequence-field-label">PAGE *</label>
                <input
                  type="number"
                  min={1}
                  className="input-field marker-page-input"
                  placeholder="55"
                  value={newPage}
                  onChange={(e) => {
                    setNewPage(e.target.value);
                    if (formError) setFormError('');
                  }}
                />
              </div>

              {/* Color selector chips */}
              <div className="marker-field-col">
                <label className="sequence-field-label">ACCENT</label>
                <div className="marker-colors-row">
                  {MILESTONE_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`marker-color-btn ${newColor === c.hex ? 'active' : ''}`}
                      style={{ backgroundColor: c.hex }}
                      onClick={() => setNewColor(c.hex)}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              <div className="marker-field-col auto-width align-end">
                <button
                  type="submit"
                  className="cta-btn primary marker-submit-btn"
                  disabled={!newName.trim()}
                >
                  <Plus size={14} />
                  <span>Add</span>
                </button>
              </div>
            </form>
          </div>

          {/* Chronological Milestone Timeline List */}
          <div className="markers-list-section">
            <span className="section-small-label">
              STORY MILESTONES ({markers.length})
            </span>

            {markers.length === 0 ? (
              <div className="sequence-empty-state">
                <div className="sequence-empty-icon-ring amber">
                  <Flag size={20} />
                </div>
                <h4 className="sequence-empty-title">No structure markers placed yet</h4>
                <p className="sequence-empty-desc">
                  Add key narrative tentpoles to anchor your screenplay's pacing across acts.
                </p>
              </div>
            ) : (
              <div className="markers-cards-stack">
                {sortedMarkers.map((m) => (
                  <div key={m.id} className="marker-card">
                    <div className="marker-card-left">
                      <span
                        className="marker-bullet-dot"
                        style={{
                          backgroundColor: m.color || '#FFB547',
                          boxShadow: `0 0 8px ${m.color || '#FFB547'}`
                        }}
                      />
                      <strong className="marker-card-title">{m.name}</strong>
                    </div>

                    <div className="marker-card-right">
                      <span className="marker-card-page-pill">
                        Page {m.page}
                      </span>
                      <button
                        type="button"
                        className="marker-delete-btn"
                        onClick={() => handleRemoveMarker(m.id)}
                        title="Delete milestone"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="beat-modal-footer">
          <button type="button" className="control-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="cta-btn primary" onClick={handleSave}>
            Save Structure Points
          </button>
        </div>
      </div>
    </div>
  );
};
