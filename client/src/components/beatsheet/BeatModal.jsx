import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Tag,
  Palette,
  FileText,
  MapPin,
  User,
  Layers,
  Sparkles
} from 'lucide-react';
import { BEAT_COLORS, DEFAULT_STORYLINES } from './beatSheetConstants';
import { PremiumSelect } from '../common/PremiumSelect';

export const BeatModal = ({
  isOpen,
  onClose,
  onSave,
  initialBeat = null,
  acts = [],
  sequences = [],
  preselectedAct = null,
  preselectedPage = null
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [act, setAct] = useState('');
  const [pageStart, setPageStart] = useState('');
  const [pageEnd, setPageEnd] = useState('');
  const [color, setColor] = useState('#00E5FF');
  const [image, setImage] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [storyline, setStoryline] = useState('');
  const [character, setCharacter] = useState('');
  const [location, setLocation] = useState('');
  const [sequenceId, setSequenceId] = useState('');
  const [notes, setNotes] = useState('');

  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (initialBeat) {
      setTitle(initialBeat.title || '');
      setDescription(initialBeat.description || '');
      setAct(initialBeat.act || '');
      setPageStart(initialBeat.pageStart != null ? initialBeat.pageStart : '');
      setPageEnd(initialBeat.pageEnd != null ? initialBeat.pageEnd : '');
      setColor(initialBeat.color || '#00E5FF');
      setImage(initialBeat.image || '');
      setTags(Array.isArray(initialBeat.tags) ? initialBeat.tags : []);
      setStoryline(initialBeat.storyline || '');
      setCharacter(initialBeat.character || '');
      setLocation(initialBeat.location || '');
      setSequenceId(initialBeat.sequenceId || '');
      setNotes(initialBeat.notes || '');
      setShowAdvanced(
        Boolean(
          initialBeat.image ||
          (initialBeat.tags && initialBeat.tags.length > 0) ||
          initialBeat.storyline ||
          initialBeat.character ||
          initialBeat.location ||
          initialBeat.sequenceId ||
          initialBeat.notes
        )
      );
    } else {
      setTitle('');
      setDescription('');
      setAct(preselectedAct || '');
      setPageStart(preselectedPage != null ? preselectedPage : '');
      setPageEnd(preselectedPage != null ? preselectedPage : '');
      setColor('#00E5FF');
      setImage('');
      setTags([]);
      setTagInput('');
      setStoryline('');
      setCharacter('');
      setLocation('');
      setSequenceId('');
      setNotes('');
      setShowAdvanced(false);
    }
  }, [initialBeat, preselectedAct, preselectedPage, isOpen]);

  if (!isOpen) return null;

  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    const cleanTag = tagInput.trim().startsWith('#') ? tagInput.trim() : `#${tagInput.trim()}`;
    if (!tags.includes(cleanTag)) {
      setTags([...tags, cleanTag]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setImage(uploadEvent.target?.result || '');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const parsedStart = pageStart !== '' ? parseInt(pageStart, 10) : null;
    let parsedEnd = pageEnd !== '' ? parseInt(pageEnd, 10) : parsedStart;
    if (parsedStart != null && parsedEnd != null && parsedEnd < parsedStart) {
      parsedEnd = parsedStart;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      act: act || null,
      pageStart: parsedStart,
      pageEnd: parsedEnd,
      color,
      image,
      tags,
      storyline,
      character,
      location,
      sequenceId: sequenceId || null,
      notes: notes.trim()
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="beat-modal-backdrop" onClick={onClose}>
      <div className="beat-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="beat-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              className="beat-modal-accent-pill"
              style={{ backgroundColor: color }}
            />
            <h3 className="beat-modal-title">
              {initialBeat ? 'Edit Story Beat' : 'Create Story Beat'}
            </h3>
          </div>

          <button
            type="button"
            className="beat-modal-close-btn"
            onClick={onClose}
            title="Close (Esc)"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="beat-modal-form">
          {/* Title Field (Mandatory) */}
          <div className="beat-form-group">
            <label className="beat-form-label">
              TITLE <span className="required-star">*</span>
            </label>
            <input
              type="text"
              className="input-field beat-title-input"
              placeholder="e.g. Inciting Incident, The Discovery, Confrontation"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              required
            />
          </div>

          {/* Description Field */}
          <div className="beat-form-group">
            <label className="beat-form-label">DESCRIPTION</label>
            <textarea
              className="input-field beat-textarea"
              placeholder="What happens in this dramatic beat? Key decisions, conflict, or revelation..."
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Act & Page Assignment Row */}
          <div className="beat-form-grid-row">
            <div className="beat-form-group" style={{ flex: 1.5 }}>
              <PremiumSelect
                label="ASSIGNED ACT"
                value={act}
                onChange={(val) => setAct(typeof val === 'string' ? val : val.target.value)}
                options={[
                  { value: '', label: '(Unassigned / Brainstorm)' },
                  ...acts.map((a) => ({
                    value: a.name,
                    label: `${a.name} — ${a.title || `Pages ${a.startPage}–${a.endPage}`}`
                  }))
                ]}
                placeholder="(Unassigned / Brainstorm)"
              />
            </div>

            <div className="beat-form-group" style={{ flex: 1 }}>
              <label className="beat-form-label">PAGE START</label>
              <input
                type="number"
                min={1}
                className="input-field"
                placeholder="Page"
                value={pageStart}
                onChange={(e) => {
                  setPageStart(e.target.value);
                  if (!pageEnd) setPageEnd(e.target.value);
                }}
              />
            </div>

            <div className="beat-form-group" style={{ flex: 1 }}>
              <label className="beat-form-label">PAGE END</label>
              <input
                type="number"
                min={pageStart ? parseInt(pageStart, 10) : 1}
                className="input-field"
                placeholder="End"
                value={pageEnd}
                onChange={(e) => setPageEnd(e.target.value)}
              />
            </div>
          </div>

          {/* Color Palette Picker */}
          <div className="beat-form-group">
            <label className="beat-form-label">COLOR THEME</label>
            <div className="beat-color-palette-row">
              {BEAT_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`beat-color-chip ${color === c.hex ? 'active' : ''}`}
                  style={{ backgroundColor: c.hex }}
                  onClick={() => setColor(c.hex)}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          {/* Progressive Disclosure Toggle */}
          <button
            type="button"
            className="beat-advanced-toggle"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            <span>{showAdvanced ? 'Hide advanced details' : 'More details (Image, Tags, Storyline, Notes)'}</span>
            {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {/* Advanced Section */}
          {showAdvanced && (
            <div className="beat-advanced-panel">
              {/* Image Reference */}
              <div className="beat-form-group">
                <label className="beat-form-label">
                  <ImageIcon size={12} style={{ display: 'inline', marginRight: 4 }} />
                  IMAGE REFERENCE
                </label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Image URL (or upload below)"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <label className="control-btn" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    Browse...
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleImageFileChange}
                    />
                  </label>
                  {image && (
                    <button
                      type="button"
                      className="control-btn"
                      onClick={() => setImage('')}
                      style={{ color: '#EF4444' }}
                    >
                      Clear
                    </button>
                  )}
                </div>
                {image && (
                  <div className="beat-modal-image-preview">
                    <img src={image} alt="Beat inspiration" />
                  </div>
                )}
              </div>

              {/* Storyline & Sequence Row */}
              <div className="beat-form-grid-row">
                <div className="beat-form-group" style={{ flex: 1 }}>
                  <label className="beat-form-label">STORYLINE / THREAD</label>
                  <input
                    list="storylines-list"
                    className="input-field"
                    placeholder="e.g. Main Plot, Character Arc"
                    value={storyline}
                    onChange={(e) => setStoryline(e.target.value)}
                  />
                  <datalist id="storylines-list">
                    {DEFAULT_STORYLINES.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </div>

                {sequences.length > 0 && (
                  <div className="beat-form-group" style={{ flex: 1 }}>
                    <PremiumSelect
                      label="SEQUENCE"
                      value={sequenceId}
                      onChange={(val) => setSequenceId(typeof val === 'string' ? val : val.target.value)}
                      options={[
                        { value: '', label: 'None (Direct to Act)' },
                        ...sequences.map((seq) => ({
                          value: seq.id,
                          label: `${seq.name} (p.${seq.startPage}–${seq.endPage})`
                        }))
                      ]}
                      placeholder="None (Direct to Act)"
                    />
                  </div>
                )}
              </div>

              {/* Character & Location Row */}
              <div className="beat-form-grid-row">
                <div className="beat-form-group" style={{ flex: 1 }}>
                  <label className="beat-form-label">
                    <User size={12} style={{ display: 'inline', marginRight: 4 }} />
                    CHARACTER
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Protagonist / Key characters"
                    value={character}
                    onChange={(e) => setCharacter(e.target.value)}
                  />
                </div>

                <div className="beat-form-group" style={{ flex: 1 }}>
                  <label className="beat-form-label">
                    <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                    LOCATION
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Setting / Scene location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
              </div>

              {/* Tags Input */}
              <div className="beat-form-group">
                <label className="beat-form-label">
                  <Tag size={12} style={{ display: 'inline', marginRight: 4 }} />
                  TAGS
                </label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Type tag (e.g. #twist, #action) and press Add"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="control-btn"
                    onClick={handleAddTag}
                  >
                    Add Tag
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="beat-modal-tags-wrap">
                    {tags.map((t) => (
                      <span key={t} className="beat-tag-chip">
                        {t}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(t)}
                          className="beat-tag-chip-remove"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Notes */}
              <div className="beat-form-group">
                <label className="beat-form-label">WRITER NOTES</label>
                <textarea
                  className="input-field beat-textarea"
                  placeholder="Private development notes, subtext, cinematic references..."
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Modal Footer Actions */}
          <div className="beat-modal-footer">
            <button
              type="button"
              className="control-btn"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cta-btn primary"
              disabled={!title.trim()}
            >
              <Sparkles size={14} />
              <span>{initialBeat ? 'Save Changes' : 'Create Beat'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
