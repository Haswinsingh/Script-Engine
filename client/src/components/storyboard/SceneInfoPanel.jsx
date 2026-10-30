import React from 'react';
import { Film, Sliders, Copy, Trash2, ChevronDown } from 'lucide-react';
import PremiumSelect from '../common/PremiumSelect';

const SHOT_TYPES = [
  'Establishing Shot',
  'Extreme Wide Shot',
  'Wide Shot',
  'Full Shot',
  'Medium Shot',
  'Medium Close-Up',
  'Close-Up',
  'Extreme Close-Up',
  'Over the Shoulder',
  'Two Shot',
  'POV',
  'Insert'
];

const CAMERA_ANGLES = [
  'Eye Level',
  'High Angle',
  'Low Angle',
  'Dutch Angle',
  "Bird's Eye",
  "Worm's Eye"
];

const CAMERA_MOVEMENTS = [
  'Static',
  'Pan',
  'Tilt',
  'Dolly',
  'Truck',
  'Crane',
  'Zoom',
  'Handheld'
];

const LENS_PRESETS = [
  '18mm Ultra-Wide',
  '24mm Wide',
  '35mm Standard Narrative',
  '50mm Prime',
  '85mm Portrait',
  '105mm Telephoto',
  '24-70mm Zoom',
  '70-200mm Telephoto Zoom',
  'Anamorphic 2x'
];

export const SceneInfoPanel = ({
  metadata = {},
  onChangeMetadata = () => {},
  onDuplicateShot = () => {},
  onClearShot = () => {},
  shotNumber = 1,
  totalShots = 1
}) => {
  const updateField = (field, value) => {
    onChangeMetadata({ ...metadata, [field]: value });
  };

  return (
    <aside className="sb-scene-panel">
      {/* Header */}
      <div className="sb-scene-panel-header">
        <div>
          <span className="sb-scene-panel-title">SCENE INFORMATION</span>
          <div style={{ fontSize: '0.66rem', color: 'var(--text-dim, #64748B)', marginTop: 2 }}>
            Shot {shotNumber} of {totalShots}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          <button
            className="sb-page-action-icon-btn"
            onClick={onDuplicateShot}
            title="Duplicate Shot"
          >
            <Copy size={13} />
          </button>
          <button
            className="sb-page-action-icon-btn delete"
            onClick={onClearShot}
            title="Clear Shot Drawing"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Form Fields */}
      <div className="sb-scene-panel-body">
        {/* SCENE & SHOT NUMBERS */}
        <div className="sb-form-grid-2">
          <div className="sb-form-group">
            <label className="sb-form-label">SCENE</label>
            <input
              type="text"
              className="sb-form-input"
              value={metadata.scene || ''}
              onChange={(e) => updateField('scene', e.target.value)}
              placeholder="e.g. 1A"
            />
          </div>
          <div className="sb-form-group">
            <label className="sb-form-label">SHOT</label>
            <input
              type="text"
              className="sb-form-input"
              value={metadata.shot || ''}
              onChange={(e) => updateField('shot', e.target.value)}
              placeholder="e.g. 1"
            />
          </div>
        </div>

        {/* LOCATION */}
        <div className="sb-form-group">
          <label className="sb-form-label">LOCATION</label>
          <input
            type="text"
            className="sb-form-input"
            value={metadata.location || ''}
            onChange={(e) => updateField('location', e.target.value)}
            placeholder="e.g. INT. CLASSROOM - DAY"
          />
        </div>

        {/* CAMERA / SHOT TYPE */}
        <div className="sb-form-group">
          <label className="sb-form-label">CAMERA / SHOT TYPE</label>
          <PremiumSelect
            size="sm"
            value={metadata.shotType || 'Medium Shot'}
            onChange={(val) => updateField('shotType', val)}
            options={SHOT_TYPES}
          />
        </div>

        {/* CAMERA ANGLE */}
        <div className="sb-form-group">
          <label className="sb-form-label">CAMERA ANGLE</label>
          <PremiumSelect
            size="sm"
            value={metadata.cameraAngle || 'Eye Level'}
            onChange={(val) => updateField('cameraAngle', val)}
            options={CAMERA_ANGLES}
          />
        </div>

        {/* CAMERA MOVEMENT */}
        <div className="sb-form-group">
          <label className="sb-form-label">CAMERA MOVEMENT</label>
          <PremiumSelect
            size="sm"
            value={metadata.cameraMovement || 'Static'}
            onChange={(val) => updateField('cameraMovement', val)}
            options={CAMERA_MOVEMENTS}
          />
        </div>

        {/* LENS */}
        <div className="sb-form-group">
          <label className="sb-form-label">LENS</label>
          <input
            type="text"
            className="sb-form-input"
            list="lens-presets"
            value={metadata.lens || ''}
            onChange={(e) => updateField('lens', e.target.value)}
            placeholder="e.g. 35mm Prime"
          />
          <datalist id="lens-presets">
            {LENS_PRESETS.map(l => (
              <option key={l} value={l} />
            ))}
          </datalist>
        </div>

        {/* CHARACTERS */}
        <div className="sb-form-group">
          <label className="sb-form-label">CHARACTERS</label>
          <input
            type="text"
            className="sb-form-input"
            value={metadata.characters || ''}
            onChange={(e) => updateField('characters', e.target.value)}
            placeholder="e.g. Arthur, Elena"
          />
        </div>

        {/* ACTION / NOTES */}
        <div className="sb-form-group">
          <label className="sb-form-label">ACTION / NOTES</label>
          <textarea
            className="sb-form-textarea"
            rows={3}
            value={metadata.action || ''}
            onChange={(e) => updateField('action', e.target.value)}
            placeholder="Describe character actions, blocking, and movement..."
          />
        </div>

        {/* DIALOGUE / AUDIO */}
        <div className="sb-form-group">
          <label className="sb-form-label">DIALOGUE / AUDIO</label>
          <textarea
            className="sb-form-textarea"
            rows={3}
            value={metadata.dialogue || ''}
            onChange={(e) => updateField('dialogue', e.target.value)}
            placeholder="Key dialogue lines, music cues, sound effects..."
          />
        </div>
      </div>
    </aside>
  );
};
