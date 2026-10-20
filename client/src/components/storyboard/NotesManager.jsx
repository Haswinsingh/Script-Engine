import React from 'react';
import { FileText, MessageSquare, Volume2, Sparkles, Tag } from 'lucide-react';

const PRODUCTION_TAGS = [
  '[VFX Required]',
  '[Stunts / Blocking]',
  '[SFX Audio Cue]',
  '[Practical Effects]',
  '[Special Lighting]',
  '[Continuity Critical]'
];

export const NotesManager = ({
  metadata = {},
  onChangeMetadata = () => {},
  shotNumber = 1
}) => {
  const updateField = (field, value) => {
    onChangeMetadata({ ...metadata, [field]: value });
  };

  const handleAppendTag = (tag) => {
    const current = metadata.directorNotes || metadata.notes || '';
    const updated = current ? `${current}\n${tag} ` : `${tag} `;
    updateField('directorNotes', updated);
  };

  return (
    <div className="sb-notes-manager-panel">
      {/* Header Info */}
      <div className="sb-panel-section-header">
        <div className="sb-panel-shot-badge">
          <FileText size={13} className="text-cyan-400" />
          <span>SHOT {metadata.shot || shotNumber} PRODUCTION NOTES</span>
        </div>
      </div>

      <div className="sb-panel-scrollable-content">
        {/* 1. Action & Blocking Notes */}
        <div className="sb-form-group">
          <label className="sb-form-label flex items-center gap-1">
            <Sparkles size={11} className="text-cyan-400" />
            <span>ACTION / BLOCKING</span>
          </label>
          <textarea
            className="sb-form-textarea"
            rows={4}
            value={metadata.action || ''}
            onChange={(e) => updateField('action', e.target.value)}
            placeholder="Describe character actions, choreography, blocking, motion, and scene beats..."
          />
        </div>

        {/* 2. Dialogue & Audio / SFX */}
        <div className="sb-form-group mt-3">
          <label className="sb-form-label flex items-center gap-1">
            <Volume2 size={11} className="text-purple-400" />
            <span>DIALOGUE / AUDIO / SFX</span>
          </label>
          <textarea
            className="sb-form-textarea"
            rows={4}
            value={metadata.dialogue || ''}
            onChange={(e) => updateField('dialogue', e.target.value)}
            placeholder="Key dialogue lines, audio cues, voiceover, background music or ambient sound effects..."
          />
        </div>

        {/* 3. Director & Production Notes */}
        <div className="sb-form-group mt-3">
          <label className="sb-form-label flex items-center gap-1">
            <FileText size={11} className="text-emerald-400" />
            <span>DIRECTOR & PRODUCTION NOTES</span>
          </label>
          <textarea
            className="sb-form-textarea"
            rows={3}
            value={metadata.directorNotes || metadata.notes || ''}
            onChange={(e) => updateField('directorNotes', e.target.value)}
            placeholder="Lighting mood, camera rig, lenses, continuity details or technical notes..."
          />
        </div>

        {/* Quick Tag Insertions */}
        <div className="sb-form-group mt-3">
          <label className="sb-form-label flex items-center gap-1">
            <Tag size={11} className="text-cyan-400" />
            <span>QUICK PRODUCTION TAGS</span>
          </label>
          <div className="sb-pill-grid">
            {PRODUCTION_TAGS.map(tag => (
              <button
                key={tag}
                type="button"
                className="sb-option-pill text-[10px]"
                onClick={() => handleAppendTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
