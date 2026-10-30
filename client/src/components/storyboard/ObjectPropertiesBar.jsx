import React from 'react';
import {
  BringToFront, SendToBack, Copy, Trash2, RotateCw,
  Palette, Layers, Sliders, Move
} from 'lucide-react';
import { getElementBounds } from './drawingEngine';

export const ObjectPropertiesBar = React.memo(({

  selectedElements = [],
  layers = [],
  onUpdateElement = () => {},
  onDeleteSelected = () => {},
  onDuplicateSelected = () => {},
  onBringToFront = () => {},
  onSendToBack = () => {},
  onRotate = () => {}
}) => {
  if (!selectedElements || selectedElements.length === 0) return null;

  const primary = selectedElements[0];
  const isMulti = selectedElements.length > 1;
  const bounds = getElementBounds(primary);

  const handleChange = (key, value) => {
    const updatesMap = {};
    selectedElements.forEach(el => {
      updatesMap[el.id] = { [key]: value };
    });
    onUpdateElement(updatesMap);
  };

  const handlePositionChange = (dx, dy) => {
    const updatesMap = {};
    selectedElements.forEach(el => {
      if (el.type === 'stroke' && el.points) {
        const updatedPoints = el.points.map(p => ({ x: p.x + dx, y: p.y + dy }));
        updatesMap[el.id] = {
          points: updatedPoints,
          x: (el.x || bounds.x) + dx,
          y: (el.y || bounds.y) + dy
        };
      } else {
        updatesMap[el.id] = {
          x: (el.x || 0) + dx,
          y: (el.y || 0) + dy
        };
      }
    });
    onUpdateElement(updatesMap);
  };

  return (
    <div className="sb-object-properties-bar animate-fade-in" onClick={(e) => e.stopPropagation()}>
      <div className="sb-prop-badge">
        <span className="sb-prop-type-tag">
          {isMulti ? `${selectedElements.length} OBJECTS` : primary.type.toUpperCase()}
        </span>
      </div>

      <div className="sb-prop-divider" />

      {/* Position X & Y */}
      <div className="sb-prop-group">
        <div className="sb-prop-item">
          <span className="sb-prop-label">X</span>
          <input
            type="number"
            value={Math.round(primary.x !== undefined ? primary.x : bounds.x)}
            onChange={(e) => {
              const newX = Number(e.target.value);
              const curX = primary.x !== undefined ? primary.x : bounds.x;
              handlePositionChange(newX - curX, 0);
            }}
            className="sb-prop-input"
          />
        </div>
        <div className="sb-prop-item">
          <span className="sb-prop-label">Y</span>
          <input
            type="number"
            value={Math.round(primary.y !== undefined ? primary.y : bounds.y)}
            onChange={(e) => {
              const newY = Number(e.target.value);
              const curY = primary.y !== undefined ? primary.y : bounds.y;
              handlePositionChange(0, newY - curY);
            }}
            className="sb-prop-input"
          />
        </div>
      </div>

      <div className="sb-prop-divider" />

      {/* Dimensions W & H */}
      <div className="sb-prop-group">
        <div className="sb-prop-item">
          <span className="sb-prop-label">W</span>
          <input
            type="number"
            min="2"
            value={Math.round(primary.width !== undefined ? primary.width : bounds.width)}
            onChange={(e) => {
              const newW = Math.max(2, Number(e.target.value));
              handleChange('width', newW);
            }}
            className="sb-prop-input"
          />
        </div>
        <div className="sb-prop-item">
          <span className="sb-prop-label">H</span>
          <input
            type="number"
            min="2"
            value={Math.round(primary.height !== undefined ? primary.height : bounds.height)}
            onChange={(e) => {
              const newH = Math.max(2, Number(e.target.value));
              handleChange('height', newH);
            }}
            className="sb-prop-input"
          />
        </div>
      </div>

      <div className="sb-prop-divider" />

      {/* Rotation */}
      <div className="sb-prop-item">
        <span className="sb-prop-label">∠</span>
        <input
          type="number"
          min="0"
          max="360"
          value={Math.round(primary.rotation || 0)}
          onChange={(e) => handleChange('rotation', Number(e.target.value) % 360)}
          className="sb-prop-input"
          style={{ width: 44 }}
        />
        <span className="sb-unit">°</span>
      </div>

      <div className="sb-prop-divider" />

      {/* Stroke Color */}
      <div className="sb-prop-item" title="Stroke Color">
        <span className="sb-prop-label">Line</span>
        <input
          type="color"
          value={primary.strokeColor || '#000000'}
          onChange={(e) => handleChange('strokeColor', e.target.value)}
          className="sb-prop-color-input"
        />
      </div>

      {/* Fill Color (if applicable) */}
      {primary.type !== 'stroke' && (
        <div className="sb-prop-item" title="Fill Color">
          <span className="sb-prop-label">Fill</span>
          <input
            type="color"
            value={primary.fillColor && primary.fillColor !== 'none' ? primary.fillColor : '#FFFFFF'}
            onChange={(e) => handleChange('fillColor', e.target.value)}
            className="sb-prop-color-input"
          />
        </div>
      )}

      {/* Stroke Width */}
      <div className="sb-prop-item">
        <span className="sb-prop-label">Thick</span>
        <input
          type="number"
          min="1"
          max="100"
          value={primary.strokeWidth || 2}
          onChange={(e) => handleChange('strokeWidth', Math.max(1, Number(e.target.value)))}
          className="sb-prop-input"
          style={{ width: 40 }}
        />
        <span className="sb-unit">px</span>
      </div>

      {/* Opacity */}
      <div className="sb-prop-item">
        <span className="sb-prop-label">Alpha</span>
        <input
          type="number"
          min="10"
          max="100"
          value={Math.round((primary.opacity !== undefined ? primary.opacity : 1) * 100)}
          onChange={(e) => handleChange('opacity', Math.max(0.1, Number(e.target.value) / 100))}
          className="sb-prop-input"
          style={{ width: 42 }}
        />
        <span className="sb-unit">%</span>
      </div>

      <div className="sb-prop-divider" />

      {/* Layer Assignment */}
      {layers.length > 0 && (
        <div className="sb-prop-item">
          <Layers size={13} className="sb-prop-icon" />
          <select
            value={primary.layerId || layers[0]?.id}
            onChange={(e) => handleChange('layerId', e.target.value)}
            className="sb-prop-select"
          >
            {layers.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>
      )}

      <div className="sb-prop-divider" />

      {/* Z-Index & Quick Actions */}
      <div className="sb-prop-actions">
        <button
          className="sb-prop-btn"
          onClick={onBringToFront}
          title="Bring to Front"
        >
          <BringToFront size={14} />
        </button>
        <button
          className="sb-prop-btn"
          onClick={onSendToBack}
          title="Send to Back"
        >
          <SendToBack size={14} />
        </button>
        <button
          className="sb-prop-btn"
          onClick={() => onRotate(90)}
          title="Rotate 90° Clockwise"
        >
          <RotateCw size={14} />
        </button>
        <button
          className="sb-prop-btn"
          onClick={onDuplicateSelected}
          title="Duplicate (Ctrl+D)"
        >
          <Copy size={14} />
        </button>
        <button
          className="sb-prop-btn sb-prop-btn-danger"
          onClick={onDeleteSelected}
          title="Delete (Delete / Backspace)"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
});

