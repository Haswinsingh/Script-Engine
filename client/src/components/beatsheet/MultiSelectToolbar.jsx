import React, { useState } from 'react';
import {
  X,
  Copy,
  Trash2,
  ArrowRight,
  Palette,
  Check
} from 'lucide-react';
import { BEAT_COLORS } from './beatSheetConstants';
import PremiumSelect from '../common/PremiumSelect';

export const MultiSelectToolbar = ({
  selectedCount = 0,
  acts = [],
  onClearSelection,
  onBulkMove,
  onBulkColor,
  onBulkDuplicate,
  onBulkDelete
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [targetAct, setTargetAct] = useState(acts[0]?.name || 'Act I');
  const [targetPage, setTargetPage] = useState('1');

  if (selectedCount <= 1) return null;

  const handleMoveSubmit = () => {
    onBulkMove({
      act: targetAct,
      pageStart: parseInt(targetPage, 10) || 1
    });
  };

  const actOptions = [
    { value: '', label: 'Unassigned' },
    ...acts.map((a) => ({ value: a.name, label: a.name }))
  ];

  return (
    <div className="beat-multiselect-floating-bar">
      <div className="multiselect-left">
        <span className="multiselect-count-badge">{selectedCount}</span>
        <span className="multiselect-label">beats selected</span>
      </div>

      <div className="multiselect-actions-group">
        {/* Move to Act / Page */}
        <div className="multiselect-move-controls">
          <span className="multiselect-action-hint">Move to:</span>
          <div style={{ minWidth: '130px' }}>
            <PremiumSelect
              value={targetAct}
              onChange={(val) => setTargetAct(val)}
              options={actOptions}
              size="sm"
            />
          </div>

          {targetAct && (
            <input
              type="number"
              min={1}
              className="input-field mini-number-input"
              placeholder="Page"
              value={targetPage}
              onChange={(e) => setTargetPage(e.target.value)}
              title="Target page"
            />
          )}

          <button
            className="control-btn mini"
            onClick={handleMoveSubmit}
            title="Move selected beats"
          >
            <ArrowRight size={12} /> Move
          </button>
        </div>

        {/* Change Color */}
        <div style={{ position: 'relative' }}>
          <button
            className="control-btn mini"
            onClick={() => setShowColorPicker(!showColorPicker)}
            title="Change color of selected beats"
          >
            <Palette size={12} /> Color
          </button>

          {showColorPicker && (
            <div className="multiselect-color-dropdown">
              {BEAT_COLORS.map((c) => (
                <button
                  key={c.id}
                  className="color-picker-dot"
                  style={{ backgroundColor: c.hex }}
                  onClick={() => {
                    onBulkColor(c.hex);
                    setShowColorPicker(false);
                  }}
                  title={c.label}
                />
              ))}
            </div>
          )}
        </div>

        {/* Duplicate */}
        <button
          className="control-btn mini"
          onClick={onBulkDuplicate}
          title="Duplicate selected beats"
        >
          <Copy size={12} /> Duplicate
        </button>

        {/* Delete */}
        <button
          className="control-btn mini delete-danger-btn"
          onClick={onBulkDelete}
          title="Delete selected beats"
        >
          <Trash2 size={12} color="#EF4444" /> Delete
        </button>
      </div>

      <button
        className="multiselect-close-btn"
        onClick={onClearSelection}
        title="Deselect all (Esc)"
      >
        <X size={14} />
      </button>
    </div>
  );
};
