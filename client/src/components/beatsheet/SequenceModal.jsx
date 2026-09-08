import React, { useState } from 'react';
import { X, Layers, Plus, Trash2 } from 'lucide-react';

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
  const [endPage, setEndPage] = useState('10');
  const [summary, setSummary] = useState('');

  if (!isOpen) return null;

  const handleAddSequence = () => {
    if (!name.trim()) return;
    const newSeq = {
      id: 'seq-' + Date.now(),
      name: name.trim(),
      actName,
      startPage: parseInt(startPage, 10) || 1,
      endPage: parseInt(endPage, 10) || 10,
      summary: summary.trim()
    };
    setSeqList([...seqList, newSeq]);
    setName('');
    setSummary('');
  };

  const handleRemoveSequence = (id) => {
    setSeqList(seqList.filter((s) => s.id !== id));
  };

  const handleSave = () => {
    onSaveSequences(seqList);
    onClose();
  };

  return (
    <div className="beat-modal-backdrop" onClick={onClose}>
      <div className="beat-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="beat-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={18} color="#00E5FF" />
            <h3 className="beat-modal-title">Manage Story Sequences</h3>
          </div>
          <button type="button" className="beat-modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="act-modal-body">
          <p className="modal-description-sub">
            Subdivide your acts into mini-movies or thematic sequences (e.g. Sequence 1 — The Investigation: Pages 15–25).
          </p>

          <div className="add-sequence-form glass-panel" style={{ padding: '12px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input
                type="text"
                className="input-field"
                placeholder="Sequence name (e.g. The Infiltration)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ flex: 2 }}
              />
              <select
                className="input-field beat-select"
                value={actName}
                onChange={(e) => setActName(e.target.value)}
                style={{ flex: 1.2 }}
              >
                {acts.map((a) => (
                  <option key={a.id || a.name} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
              <label className="beat-form-label" style={{ margin: 0, fontSize: '0.72rem' }}>PAGES:</label>
              <input
                type="number"
                min={1}
                className="input-field"
                placeholder="Start"
                value={startPage}
                onChange={(e) => setStartPage(e.target.value)}
                style={{ width: '80px' }}
              />
              <span>–</span>
              <input
                type="number"
                min={startPage ? parseInt(startPage, 10) : 1}
                className="input-field"
                placeholder="End"
                value={endPage}
                onChange={(e) => setEndPage(e.target.value)}
                style={{ width: '80px' }}
              />
              <button
                type="button"
                className="cta-btn primary"
                onClick={handleAddSequence}
                disabled={!name.trim()}
                style={{ marginLeft: 'auto' }}
              >
                <Plus size={13} /> Add Sequence
              </button>
            </div>

            <input
              type="text"
              className="input-field"
              placeholder="Summary / Goal of sequence..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              style={{ fontSize: '0.78rem' }}
            />
          </div>

          <div className="sequences-list-stack">
            {seqList.length === 0 ? (
              <p className="empty-markers-text">No sequences defined yet.</p>
            ) : (
              seqList.map((seq) => (
                <div key={seq.id} className="sequence-item-pill">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="sequence-act-tag">{seq.actName}</span>
                      <strong>{seq.name}</strong>
                      <span className="marker-page-tag">Pages {seq.startPage}–{seq.endPage}</span>
                    </div>
                    {seq.summary && <p className="seq-summary-sub">{seq.summary}</p>}
                  </div>

                  <button
                    className="del-icon-btn"
                    onClick={() => handleRemoveSequence(seq.id)}
                    title="Delete sequence"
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
            Save Sequences
          </button>
        </div>
      </div>
    </div>
  );
};
