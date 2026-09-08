import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Layers,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { BEAT_COLORS } from './beatSheetConstants';

export const ActManagementModal = ({
  isOpen,
  onClose,
  acts = [],
  onSaveActs
}) => {
  const [actList, setActList] = useState(() => JSON.parse(JSON.stringify(acts)));

  if (!isOpen) return null;

  const handleUpdateAct = (index, field, value) => {
    setActList((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleAddAct = () => {
    const lastAct = actList[actList.length - 1];
    const nextStart = lastAct ? (lastAct.endPage || 0) + 1 : 1;
    const newAct = {
      id: 'act-' + Date.now(),
      name: `Act ${actList.length + 1}`,
      title: 'New Section',
      summary: '',
      startPage: nextStart,
      endPage: nextStart + 20,
      order: actList.length,
      color: '#00E5FF'
    };
    setActList([...actList, newAct]);
  };

  const handleRemoveAct = (index) => {
    if (actList.length <= 1) {
      alert('You must have at least one Act in your story map.');
      return;
    }
    setActList(actList.filter((_, i) => i !== index));
  };

  const handleMoveAct = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= actList.length) return;
    const copy = [...actList];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setActList(copy);
  };

  // Preset structural templates
  const applyPreset = (presetType) => {
    if (presetType === '3act') {
      setActList([
        { id: 'act-1', name: 'Act I', title: 'The Setup', summary: 'Introduction and inciting incident', startPage: 1, endPage: 30, color: '#00E5FF' },
        { id: 'act-2', name: 'Act II', title: 'Confrontation', summary: 'Rising stakes, trials, midpoint revelation', startPage: 31, endPage: 85, color: '#8B5CF6' },
        { id: 'act-3', name: 'Act III', title: 'Resolution', summary: 'Climax and final resolution', startPage: 86, endPage: 110, color: '#EC4899' }
      ]);
    } else if (presetType === '4act') {
      setActList([
        { id: 'act-1', name: 'Act I', title: 'Teaser / Setup', summary: 'Opening dilemma and hook', startPage: 1, endPage: 15, color: '#00E5FF' },
        { id: 'act-2', name: 'Act II', title: 'First Complication', summary: 'First reversal and plan initiation', startPage: 16, endPage: 30, color: '#3B82F6' },
        { id: 'act-3', name: 'Act III', title: 'Escalation', summary: 'Midpoint crisis and worst fears', startPage: 31, endPage: 45, color: '#8B5CF6' },
        { id: 'act-4', name: 'Act IV', title: 'Showdown & Tag', summary: 'Climax resolution and closing hook', startPage: 46, endPage: 60, color: '#EC4899' }
      ]);
    } else if (presetType === '5act') {
      setActList([
        { id: 'act-1', name: 'Act I', title: 'Prologue / Exposition', summary: 'Status quo and inciting incident', startPage: 1, endPage: 20, color: '#00E5FF' },
        { id: 'act-2', name: 'Act II', title: 'Rising Action', summary: 'Protagonist acts, encounters resistance', startPage: 21, endPage: 45, color: '#3B82F6' },
        { id: 'act-3', name: 'Act III', title: 'Climax of Action', summary: 'Point of no return / turning point', startPage: 46, endPage: 70, color: '#8B5CF6' },
        { id: 'act-4', name: 'Act IV', title: 'Falling Action', summary: 'Consequences and unraveling spiral', startPage: 71, endPage: 95, color: '#F59E0B' },
        { id: 'act-5', name: 'Act V', title: 'Catastrophe / Denouement', summary: 'Final resolution and tragedy or triumph', startPage: 96, endPage: 115, color: '#EC4899' }
      ]);
    }
  };

  const handleSave = () => {
    onSaveActs(actList);
    onClose();
  };

  return (
    <div className="beat-modal-backdrop" onClick={onClose}>
      <div className="beat-modal-container act-modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="beat-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={18} color="#00E5FF" />
            <h3 className="beat-modal-title">Act Structure & Page Ranges</h3>
          </div>
          <button type="button" className="beat-modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="act-modal-body">
          {/* Presets Row */}
          <div className="act-presets-row">
            <span className="presets-label">Structure Templates:</span>
            <button className="control-btn mini" onClick={() => applyPreset('3act')}>
              Standard 3-Act (Feature)
            </button>
            <button className="control-btn mini" onClick={() => applyPreset('4act')}>
              4-Act TV / One-Hour
            </button>
            <button className="control-btn mini" onClick={() => applyPreset('5act')}>
              5-Act Dramatic Arc
            </button>
          </div>

          {/* Acts List Table */}
          <div className="act-items-list">
            {actList.map((act, idx) => (
              <div key={act.id || idx} className="act-item-row glass-panel">
                <div className="act-item-reorder-col">
                  <button
                    className="act-arrow-btn"
                    disabled={idx === 0}
                    onClick={() => handleMoveAct(idx, -1)}
                    title="Move Act up"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    className="act-arrow-btn"
                    disabled={idx === actList.length - 1}
                    onClick={() => handleMoveAct(idx, 1)}
                    title="Move Act down"
                  >
                    <ArrowDown size={12} />
                  </button>
                </div>

                <div className="act-item-main-fields">
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
                    <input
                      type="text"
                      className="input-field"
                      style={{ width: '110px', fontWeight: 800, color: act.color || '#00E5FF' }}
                      value={act.name}
                      onChange={(e) => handleUpdateAct(idx, 'name', e.target.value)}
                      placeholder="e.g. Act I"
                    />

                    <input
                      type="text"
                      className="input-field"
                      style={{ flex: 1 }}
                      value={act.title || ''}
                      onChange={(e) => handleUpdateAct(idx, 'title', e.target.value)}
                      placeholder="Act subtitle (e.g. The Setup, Reversal)"
                    />

                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <label className="beat-form-label" style={{ margin: 0, fontSize: '0.72rem' }}>PAGES:</label>
                      <input
                        type="number"
                        min={1}
                        className="input-field"
                        style={{ width: '68px' }}
                        value={act.startPage}
                        onChange={(e) => handleUpdateAct(idx, 'startPage', parseInt(e.target.value, 10) || 1)}
                      />
                      <span>–</span>
                      <input
                        type="number"
                        min={act.startPage || 1}
                        className="input-field"
                        style={{ width: '68px' }}
                        value={act.endPage}
                        onChange={(e) => handleUpdateAct(idx, 'endPage', parseInt(e.target.value, 10) || 1)}
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    className="input-field"
                    style={{ fontSize: '0.78rem', color: '#94A3B8' }}
                    value={act.summary || ''}
                    onChange={(e) => handleUpdateAct(idx, 'summary', e.target.value)}
                    placeholder="Brief summary of story progress in this act..."
                  />
                </div>

                <div className="act-item-actions">
                  <button
                    className="del-icon-btn"
                    onClick={() => handleRemoveAct(idx)}
                    title="Delete Act"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button className="control-btn" onClick={handleAddAct} style={{ marginTop: '12px' }}>
            <Plus size={14} /> + Add Another Act
          </button>
        </div>

        <div className="beat-modal-footer">
          <button type="button" className="control-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="cta-btn primary" onClick={handleSave}>
            Save Act Structure
          </button>
        </div>
      </div>
    </div>
  );
};
