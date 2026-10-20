import React from 'react';
import { Camera, Move, Compass, Sliders, Maximize2, Video } from 'lucide-react';

export const SHOT_TYPES = [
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

export const CAMERA_ANGLES = [
  'Eye Level',
  'High Angle',
  'Low Angle',
  'Dutch Angle',
  "Bird's Eye",
  "Worm's Eye"
];

export const CAMERA_MOVEMENTS = [
  'Static',
  'Pan',
  'Tilt',
  'Dolly',
  'Truck',
  'Crane',
  'Zoom',
  'Handheld'
];

export const LENS_PRESETS = [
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

export const CameraControls = ({
  metadata = {},
  onChangeMetadata = () => {},
  shotNumber = 1,
  totalShots = 1
}) => {
  const updateField = (field, value) => {
    onChangeMetadata({ ...metadata, [field]: value });
  };

  const currentShotType = metadata.shotType || 'Medium Shot';
  const currentAngle = metadata.cameraAngle || 'Eye Level';
  const currentMovement = metadata.cameraMovement || 'Static';
  const currentLens = metadata.lens || '35mm Standard Narrative';

  // Common quick pills for fast selection
  const quickShotTypes = ['Wide Shot', 'Medium Shot', 'Close-Up', 'Extreme Close-Up', 'POV', 'Over the Shoulder'];
  const quickAngles = ['Eye Level', 'High Angle', 'Low Angle', 'Dutch Angle'];
  const quickMovements = ['Static', 'Pan', 'Tilt', 'Dolly', 'Handheld'];

  return (
    <div className="sb-camera-controls-panel">
      {/* Current Shot Header Info */}
      <div className="sb-panel-section-header">
        <div className="sb-panel-shot-badge">
          <Camera size={13} className="text-cyan-400" />
          <span>SHOT {metadata.shot || shotNumber} CAMERA SETUP</span>
        </div>
      </div>

      <div className="sb-panel-scrollable-content">
        {/* 1. CAMERA / SHOT TYPE */}
        <div className="sb-form-group">
          <label className="sb-form-label">
            <Video size={12} className="inline mr-1 text-cyan-400" />
            CAMERA / SHOT TYPE
          </label>
          {/* Quick preset chips */}
          <div className="sb-pill-grid">
            {quickShotTypes.map(st => (
              <button
                key={st}
                type="button"
                className={`sb-option-pill ${currentShotType === st ? 'active' : ''}`}
                onClick={() => updateField('shotType', st)}
              >
                {st.replace(' Shot', '')}
              </button>
            ))}
          </div>

          <select
            className="sb-form-select mt-2"
            value={currentShotType}
            onChange={(e) => updateField('shotType', e.target.value)}
          >
            {SHOT_TYPES.map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        {/* 2. CAMERA ANGLE */}
        <div className="sb-form-group">
          <label className="sb-form-label">
            <Compass size={12} className="inline mr-1 text-cyan-400" />
            CAMERA ANGLE
          </label>
          <div className="sb-pill-grid">
            {quickAngles.map(ca => (
              <button
                key={ca}
                type="button"
                className={`sb-option-pill ${currentAngle === ca ? 'active' : ''}`}
                onClick={() => updateField('cameraAngle', ca)}
              >
                {ca}
              </button>
            ))}
          </div>

          <select
            className="sb-form-select mt-2"
            value={currentAngle}
            onChange={(e) => updateField('cameraAngle', e.target.value)}
          >
            {CAMERA_ANGLES.map(ca => (
              <option key={ca} value={ca}>{ca}</option>
            ))}
          </select>
        </div>

        {/* 3. CAMERA MOVEMENT */}
        <div className="sb-form-group">
          <label className="sb-form-label">
            <Move size={12} className="inline mr-1 text-cyan-400" />
            CAMERA MOVEMENT
          </label>
          <div className="sb-pill-grid">
            {quickMovements.map(cm => (
              <button
                key={cm}
                type="button"
                className={`sb-option-pill ${currentMovement === cm ? 'active' : ''}`}
                onClick={() => updateField('cameraMovement', cm)}
              >
                {cm}
              </button>
            ))}
          </div>

          <select
            className="sb-form-select mt-2"
            value={currentMovement}
            onChange={(e) => updateField('cameraMovement', e.target.value)}
          >
            {CAMERA_MOVEMENTS.map(cm => (
              <option key={cm} value={cm}>{cm}</option>
            ))}
          </select>
        </div>

        {/* 4. LENS & FOCAL LENGTH */}
        <div className="sb-form-group">
          <label className="sb-form-label">
            <Sliders size={12} className="inline mr-1 text-cyan-400" />
            LENS / FOCAL LENGTH
          </label>
          <input
            type="text"
            className="sb-form-input"
            list="sb-camera-lens-presets"
            value={currentLens}
            onChange={(e) => updateField('lens', e.target.value)}
            placeholder="e.g. 35mm Standard Narrative"
          />
          <datalist id="sb-camera-lens-presets">
            {LENS_PRESETS.map(l => (
              <option key={l} value={l} />
            ))}
          </datalist>

          {/* Quick Lens Selector Buttons */}
          <div className="sb-pill-grid mt-2">
            {['24mm Wide', '35mm Narrative', '50mm Prime', '85mm Portrait', 'Anamorphic 2x'].map(lp => (
              <button
                key={lp}
                type="button"
                className={`sb-option-pill ${currentLens.includes(lp.split(' ')[0]) ? 'active' : ''}`}
                onClick={() => updateField('lens', lp.includes('Narrative') ? '35mm Standard Narrative' : lp)}
              >
                {lp.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* 5. CAMERA FRAMING SUMMARY */}
        <div className="sb-camera-summary-card">
          <div className="sb-camera-summary-header">
            <Maximize2 size={13} className="text-cyan-400" />
            <span>ACTIVE FRAMING CONFIG</span>
          </div>
          <div className="sb-camera-summary-row">
            <span className="text-slate-400">Shot:</span>
            <span className="font-semibold text-slate-200">{currentShotType}</span>
          </div>
          <div className="sb-camera-summary-row">
            <span className="text-slate-400">Angle:</span>
            <span className="font-semibold text-slate-200">{currentAngle}</span>
          </div>
          <div className="sb-camera-summary-row">
            <span className="text-slate-400">Motion:</span>
            <span className="font-semibold text-slate-200">{currentMovement}</span>
          </div>
          <div className="sb-camera-summary-row">
            <span className="text-slate-400">Lens:</span>
            <span className="font-semibold text-cyan-300">{currentLens}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
