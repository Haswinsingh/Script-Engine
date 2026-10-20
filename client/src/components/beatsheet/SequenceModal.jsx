import React, { useState } from 'react';
import {
  X,
  Sliders,
  Plus,
  Trash2,
  Edit2,
  Check,
  RotateCcw,
  AlertCircle
} from 'lucide-react';

export const SequenceModal = ({
  isOpen,
  onClose,
  acts = [],
  sequences = [],
  onSaveSequences
}) => {
  const [seqList, setSeqList] = useState(() => JSON.parse(JSON.stringify(sequences)));
  const [name, setName] = useState('');
  const [actName, setActName] = useState(acts[0]?.name || 'Act I');
  const [startPage, setStartPage] = useState('1');
  const [endPage, setEndPage] = useState('12');
  const [summary, setSummary] = useState('');
  const [editingSeqId, setEditingSeqId] = useState(null);
  const [formError, setFormError] = useState('');

  if (!isOpen) return null;

  const handleStartEdit = (seq) => {
    setEditingSeqId(seq.id);
    setName(seq.name || '');
    setActName(seq.actName || acts[0]?.name || 'Act I');
    setStartPage(String(seq.startPage || 1));
    setEndPage(String(seq.endPage || 10));
    setSummary(seq.summary || '');
    setFormError('');
  };

  const handleCancelEdit = () => {
    setEditingSeqId(null);
    setName('');
    setStartPage('1');
    setEndPage('12');
    setSummary('');
    setFormError('');
  };

  const handleAddOrUpdateSequence = (e) => {
    if (e) e.preventDefault();

    if (!name.trim()) {
      setFormError('Sequence name is required.');
      return;
    }

    const start = parseInt(startPage, 10);
    const end = parseInt(endPage, 10);

    if (isNaN(start) || start < 1) {
      setFormError('Start page must be at least 1.');
      return;
    }

    if (isNaN(end) || end < start) {
      setFormError(`End page (${end}) cannot be less than start page (${start}).`);
      return;
    }

    setFormError('');

    if (editingSeqId) {
      setSeqList((prev) =>
        prev.map((s) =>
          s.id === editingSeqId
            ? {
                ...s,
                name: name.trim(),
                actName,
                startPage: start,
                endPage: end,
                summary: summary.trim()
              }
            : s
        )
      );
      setEditingSeqId(null);
    } else {
      const newSeq = {
        id: 'seq-' + Date.now(),
        name: name.trim(),
        actName,
        startPage: start,
        endPage: end,
        summary: summary.trim()
      };
      setSeqList([...seqList, newSeq]);
    }

    setName('');
    setSummary('');
  };

  const handleRemoveSequence = (id) => {
    setSeqList(seqList.filter((s) => s.id !== id));
    if (editingSeqId === id) {
      handleCancelEdit();
    }
  };

  const handleSave = () => {
    onSaveSequences(seqList);
    onClose();
  };

  // Helper to find act color
  const getActColor = (targetActName) => {
    const found = acts.find((a) => a.name === targetActName);
    return found?.color || '#8257FF';
  };

  return (
    <div className="beat-modal-backdrop" onClick={onClose}>
      <div className="beat-modal-container act-modal-wide" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="beat-modal-header">
          <div className="modal-header-title-block">
            <div className="modal-header-icon-badge purple">
              <Sliders size={18} />
            </div>
            <div>
              <h3 className="beat-modal-title">Manage Story Sequences</h3>
              <p className="modal-header-subtitle">
                Subdivide your acts into mini-movies or thematic sequences.
              </p>
            </div>
          </div>
          <button type="button" className="beat-modal-close-btn" onClick={onClose} title="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="act-modal-body">
          {/* Sequence Creation / Edit Form Card */}
          <div className="sequence-creator-card">
            <div className="sequence-creator-header">
              <span className="section-small-label">
                {editingSeqId ? 'EDIT SEQUENCE' : 'CREATE NEW SEQUENCE'}
              </span>
              {editingSeqId && (
                <button
                  type="button"
                  className="sequence-cancel-edit-btn"
                  onClick={handleCancelEdit}
                >
                  <RotateCcw size={12} /> Cancel Editing
                </button>
              )}
            </div>

            {formError && (
              <div className="sequence-form-error">
                <AlertCircle size={14} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddOrUpdateSequence} className="sequence-form-grid">
              {/* Row 1: Name & Act */}
              <div className="sequence-form-row">
                <div className="sequence-field-col flex-2">
                  <label className="sequence-field-label">SEQUENCE NAME *</label>
                  <input
                    type="text"
                    className="input-field sequence-input"
                    placeholder="Sequence name, e.g. The Infiltration"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (formError) setFormError('');
                    }}
                  />
                </div>

                <div className="sequence-field-col flex-1">
                  <label className="sequence-field-label">ACT</label>
                  <select
                    className="input-field sequence-select"
                    value={actName}
                    onChange={(e) => setActName(e.target.value)}
                  >
                    {acts.map((a) => (
                      <option key={a.id || a.name} value={a.name}>
                        {a.name} ({a.title || 'Untitled'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Page Inputs & Add Button */}
              <div className="sequence-form-row align-end">
                <div className="sequence-field-col">
                  <label className="sequence-field-label">START PAGE *</label>
                  <input
                    type="number"
                    min={1}
                    className="input-field sequence-page-input"
                    placeholder="Start"
                    value={startPage}
                    onChange={(e) => setStartPage(e.target.value)}
                  />
                </div>

                <div className="sequence-field-col">
                  <label className="sequence-field-label">END PAGE *</label>
                  <input
                    type="number"
                    min={1}
                    className="input-field sequence-page-input"
                    placeholder="End"
                    value={endPage}
                    onChange={(e) => setEndPage(e.target.value)}
                  />
                </div>

                <div className="sequence-field-col auto-width">
                  <button
                    type="submit"
                    className="cta-btn primary sequence-submit-btn"
                    disabled={!name.trim()}
                  >
                    {editingSeqId ? <Check size={14} /> : <Plus size={14} />}
                    <span>{editingSeqId ? 'Update Sequence' : 'Add Sequence'}</span>
                  </button>
                </div>
              </div>

              {/* Row 3: Summary */}
              <div className="sequence-form-row">
                <div className="sequence-field-col full-width">
                  <label className="sequence-field-label">SUMMARY / NARRATIVE GOAL</label>
                  <input
                    type="text"
                    className="input-field sequence-input"
                    placeholder="Summary or narrative goal..."
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                  />
                </div>
              </div>
            </form>
          </div>

          {/* Existing Sequences List */}
          <div className="sequences-list-section">
            <span className="section-small-label">
              EXISTING SEQUENCES ({seqList.length})
            </span>

            {seqList.length === 0 ? (
              <div className="sequence-empty-state">
                <div className="sequence-empty-icon-ring">
                  <Sliders size={20} />
                </div>
                <h4 className="sequence-empty-title">No sequences yet</h4>
                <p className="sequence-empty-desc">
                  Create your first sequence to organize your story into meaningful narrative sections.
                </p>
              </div>
            ) : (
              <div className="sequences-cards-stack">
                {seqList.map((seq) => {
                  const actCol = getActColor(seq.actName);
                  const isEditing = editingSeqId === seq.id;
                  const pageDuration = Math.max(1, (seq.endPage || 1) - (seq.startPage || 1) + 1);

                  return (
                    <div
                      key={seq.id}
                      className={`sequence-card ${isEditing ? 'editing' : ''}`}
                    >
                      <div className="sequence-card-main">
                        <div className="sequence-card-header">
                          <span
                            className="sequence-act-badge"
                            style={{
                              borderColor: actCol,
                              color: actCol,
                              backgroundColor: `${actCol}15`
                            }}
                          >
                            {seq.actName}
                          </span>
                          <strong className="sequence-card-title">{seq.name}</strong>
                          <span className="sequence-card-pages">
                            Pages {seq.startPage}–{seq.endPage} ({pageDuration} pp.)
                          </span>
                        </div>

                        {seq.summary && (
                          <p className="sequence-card-summary">{seq.summary}</p>
                        )}
                      </div>

                      <div className="sequence-card-actions">
                        <button
                          type="button"
                          className="sequence-action-btn"
                          onClick={() => handleStartEdit(seq)}
                          title="Edit sequence"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          className="sequence-action-btn delete"
                          onClick={() => handleRemoveSequence(seq.id)}
                          title="Delete sequence"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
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
            Save Sequences
          </button>
        </div>
      </div>
    </div>
  );
};
