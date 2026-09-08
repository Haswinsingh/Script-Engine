import React, { useState } from 'react';
import { X, Flag, Plus, Trash2 } from 'lucide-react';
import { BEAT_COLORS } from './beatSheetConstants';

export const StructureMarkerModal = ({
  isOpen,
  onClose,
  structurePoints = [],
  onSaveStructurePoints
}) => {
  const [markers, setMarkers] = useState(() => JSON.parse(JSON.stringify(structurePoints)));
  const [newName, setNewName] = useState('');
  const [newPage, setNewPage] = useState('55');
  const [newColor, setNewColor] = useState('#F59E0B');

  if (!isOpen) return null;

  const handleAddMarker = () => {
    if (!newName.trim()) return;
    const item = {
      id: 'sp-' + Date.now(),
      name: newName.trim(),
      page: parseInt(newPage, 10) || 1,
      color: newColor,
      description: ''
    };
    setMarkers([...markers, item]);
    setNewName('');
    setNewPage('');
  };

  const handleRemoveMarker = (id) => {
    setMarkers(markers.filter((m) => m.id !== id));
  };

  const handleSave = () => {
    onSaveStructurePoints(markers);
    onClose();
  };

  return (
    <div className="beat-modal-backdrop" onClick={onClose}>
      <div className="beat-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="beat-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flag size={18} color="#F59E0B" />
            <h3 className="beat-modal-title">Story Structure Markers</h3>
          </div>
          <button type="button" className="beat-modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="act-modal-body">
          <p className="modal-description-sub">
            Add key narrative tentpoles (e.g. Inciting Incident, Midpoint, All Is Lost) to anchor your timeline pacing.
          </p>

          {/* Add New Marker Row */}
          <div className="add-marker-inputs-row glass-panel">
            <input
              type="text"
              className="input-field"
              placeholder="Marker name (e.g. Midpoint)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              style={{ flex: 2 }}
            />
            <input
              type="number"
              min={1}
              className="input-field"
              placeholder="Page #"
              value={newPage}
              onChange={(e) => setNewPage(e.target.value)}
              style={{ width: '80px' }}
            />
            <select
              className="input-field beat-select"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              style={{ width: '110px' }}
            >
              {BEAT_COLORS.map((c) => (
                <option key={c.id} value={c.hex}>
                  {c.label.split('/')[0]}
                </option>
              ))}
            </select>
            <button
              className="cta-btn primary"
              onClick={handleAddMarker}
              disabled={!newName.trim()}
            >
              <Plus size={14} /> Add
            </button>
          </div>

          {/* Existing Markers List */}
          <div className="markers-list-stack">
            {markers.length === 0 ? (
              <p className="empty-markers-text">No structure markers placed yet.</p>
            ) : (
              markers.map((m) => (
                <div key={m.id} className="marker-item-pill">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      className="marker-color-dot"
                      style={{ backgroundColor: m.color || '#F59E0B' }}
                    />
                    <strong style={{ color: '#F8FAFC', fontSize: '0.85rem' }}>{m.name}</strong>
                    <span className="marker-page-tag">Page {m.page}</span>
                  </div>

                  <button
                    className="del-icon-btn"
                    onClick={() => handleRemoveMarker(m.id)}
                    title="Remove marker"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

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
