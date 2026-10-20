import React, { useState, useMemo } from 'react';
import {
  X,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Layers,
  AlertCircle,
  Check
} from 'lucide-react';

const ACT_PALETTE = ['#00D9FF', '#8257FF', '#FF4DA6', '#FFB547', '#4285FF', '#20D6A1'];

export const ActManagementModal = ({
  isOpen,
  onClose,
  acts = [],
  onSaveActs
}) => {
  const [actList, setActList] = useState(() => JSON.parse(JSON.stringify(acts)));
  const [selectedTemplate, setSelectedTemplate] = useState('3act');

  // Validate act page ranges and check for overlaps
  const validationErrors = useMemo(() => {
    const errors = [];
    actList.forEach((act, idx) => {
      const start = Number(act.startPage);
      const end = Number(act.endPage);

      if (isNaN(start) || start < 1) {
        errors.push(`${act.name || `Act ${idx + 1}`}: Start page must be at least 1.`);
      }
      if (isNaN(end) || end < start) {
        errors.push(`${act.name || `Act ${idx + 1}`}: End page (${end}) cannot be less than start page (${start}).`);
      }
      if (idx > 0) {
        const prevEnd = Number(actList[idx - 1].endPage);
        if (start <= prevEnd) {
          errors.push(
            `${act.name || `Act ${idx + 1}`} (page ${start}) overlaps or starts before previous ${actList[idx - 1].name || `Act ${idx}`} end page (${prevEnd}).`
          );
        }
      }
    });
    return errors;
  }, [actList]);

  if (!isOpen) return null;

  const handleUpdateAct = (index, field, value) => {
    setActList((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
    setSelectedTemplate('custom');
  };

  const handleAddAct = () => {
    const lastAct = actList[actList.length - 1];
    const nextStart = lastAct ? (Number(lastAct.endPage) || 0) + 1 : 1;
    const actNumber = actList.length + 1;
    const color = ACT_PALETTE[(actNumber - 1) % ACT_PALETTE.length];

    const newAct = {
      id: 'act-' + Date.now(),
      name: `Act ${actNumber}`,
      title: 'New Section',
      summary: '',
      startPage: nextStart,
      endPage: nextStart + 19,
      order: actList.length,
      color
    };
    setActList([...actList, newAct]);
    setSelectedTemplate('custom');
  };

  const handleRemoveAct = (index) => {
    if (actList.length <= 1) {
      alert('You must have at least one Act in your story map.');
      return;
    }
    setActList(actList.filter((_, i) => i !== index));
    setSelectedTemplate('custom');
  };

  const handleMoveAct = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= actList.length) return;
    const copy = [...actList];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setActList(copy);
    setSelectedTemplate('custom');
  };

  // Preset structural templates
  const applyPreset = (presetType) => {
    setSelectedTemplate(presetType);
    if (presetType === '3act') {
      setActList([
        {
          id: 'act-1',
          name: 'Act I',
          title: 'The Setup',
          summary: 'Introduce the world, protagonist routine, inciting incident, and decisive call to action.',
          startPage: 1,
          endPage: 30,
          color: '#00D9FF'
        },
        {
          id: 'act-2',
          name: 'Act II',
          title: 'Confrontation & Trials',
          summary: 'Rising tension, crossing the threshold, midpoint stakes reversal, and darkest moment.',
          startPage: 31,
          endPage: 85,
          color: '#8257FF'
        },
        {
          id: 'act-3',
          name: 'Act III',
          title: 'Resolution & Climax',
          summary: 'Final preparation, climax confrontation, synthesis of inner/outer goal, and the new world.',
          startPage: 86,
          endPage: 110,
          color: '#FF4DA6'
        }
      ]);
    } else if (presetType === '4act') {
      setActList([
        {
          id: 'act-1',
          name: 'Act I',
          title: 'Teaser / Setup',
          summary: 'Opening dilemma, world status quo, and the disruption catalyst.',
          startPage: 1,
          endPage: 15,
          color: '#00D9FF'
        },
        {
          id: 'act-2',
          name: 'Act II',
          title: 'First Complication',
          summary: 'First major trial, complications arise, commitment to plan.',
          startPage: 16,
          endPage: 30,
          color: '#4285FF'
        },
        {
          id: 'act-3',
          name: 'Act III',
          title: 'Escalation & Crisis',
          summary: 'Midpoint crisis, worst fears realized, ticking clock activates.',
          startPage: 31,
          endPage: 45,
          color: '#8257FF'
        },
        {
          id: 'act-4',
          name: 'Act IV',
          title: 'Showdown & Tag',
          summary: 'Climax showdown, resolution of episode arc, and hook/tag.',
          startPage: 46,
          endPage: 60,
          color: '#FF4DA6'
        }
      ]);
    } else if (presetType === '5act') {
      setActList([
        {
          id: 'act-1',
          name: 'Act I',
          title: 'Prologue / Exposition',
          summary: 'Status quo, dramatic premise, and initial catalyst event.',
          startPage: 1,
          endPage: 20,
          color: '#00D9FF'
        },
        {
          id: 'act-2',
          name: 'Act II',
          title: 'Rising Action',
          summary: 'Protagonist acts decisively, encounters escalating resistance.',
          startPage: 21,
          endPage: 45,
          color: '#4285FF'
        },
        {
          id: 'act-3',
          name: 'Act III',
          title: 'Climax of Action',
          summary: 'Central turning point, point of no return, structural apex.',
          startPage: 46,
          endPage: 70,
          color: '#8257FF'
        },
        {
          id: 'act-4',
          name: 'Act IV',
          title: 'Falling Action / Spiral',
          summary: 'Consequences unravel, downward spiral, darkest night.',
          startPage: 71,
          endPage: 95,
          color: '#FFB547'
        },
        {
          id: 'act-5',
          name: 'Act V',
          title: 'Resolution & Denouement',
          summary: 'Final reckoning, triumph or tragedy, moral synthesis.',
          startPage: 96,
          endPage: 115,
          color: '#FF4DA6'
        }
      ]);
    }
  };

  const handleSave = () => {
    if (validationErrors.length > 0) return;
    onSaveActs(actList);
    onClose();
  };

  return (
    <div className="beat-modal-backdrop" onClick={onClose}>
      <div className="beat-modal-container act-modal-wide" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="beat-modal-header">
          <div className="modal-header-title-block">
            <div className="modal-header-icon-badge cyan">
              <Layers size={18} />
            </div>
            <div>
              <h3 className="beat-modal-title">Act Structure & Page Ranges</h3>
              <p className="modal-header-subtitle">
                Configure your screenplay's narrative acts and page allocations across the timeline.
              </p>
            </div>
          </div>
          <button type="button" className="beat-modal-close-btn" onClick={onClose} title="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="act-modal-body">
          {/* Structure Templates Segmented Cards */}
          <div className="act-templates-section">
            <span className="section-small-label">STRUCTURE TEMPLATES</span>
            <div className="act-templates-grid">
              <div
                className={`act-template-card ${selectedTemplate === '3act' ? 'active' : ''}`}
                onClick={() => applyPreset('3act')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && applyPreset('3act')}
              >
                <div className="template-card-top">
                  <span className="template-card-title">Standard 3-Act</span>
                  {selectedTemplate === '3act' && <Check size={14} className="template-check-icon" />}
                </div>
                <span className="template-card-meta">Feature Film • 110 pages</span>
                <p className="template-card-desc">Setup, Confrontation, and Resolution</p>
              </div>

              <div
                className={`act-template-card ${selectedTemplate === '4act' ? 'active' : ''}`}
                onClick={() => applyPreset('4act')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && applyPreset('4act')}
              >
                <div className="template-card-top">
                  <span className="template-card-title">4-Act TV / Streaming</span>
                  {selectedTemplate === '4act' && <Check size={14} className="template-check-icon" />}
                </div>
                <span className="template-card-meta">One-Hour Drama • 60 pages</span>
                <p className="template-card-desc">Teaser, Complication, Crisis, and Tag</p>
              </div>

              <div
                className={`act-template-card ${selectedTemplate === '5act' ? 'active' : ''}`}
                onClick={() => applyPreset('5act')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && applyPreset('5act')}
              >
                <div className="template-card-top">
                  <span className="template-card-title">5-Act Dramatic Arc</span>
                  {selectedTemplate === '5act' && <Check size={14} className="template-check-icon" />}
                </div>
                <span className="template-card-meta">Prestige Drama • 115 pages</span>
                <p className="template-card-desc">Freytag's pyramid with rising & falling arcs</p>
              </div>
            </div>
          </div>

          {/* Validation Warning Notice (if any) */}
          {validationErrors.length > 0 && (
            <div className="act-validation-warning">
              <AlertCircle size={16} className="warning-icon" />
              <div className="warning-content">
                <strong>Please adjust your act page allocations:</strong>
                <ul>
                  {validationErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Act Cards List */}
          <div className="act-cards-stack">
            <span className="section-small-label">TIMELINE ACTS ({actList.length})</span>

            {actList.map((act, idx) => {
              const start = Number(act.startPage) || 1;
              const end = Number(act.endPage) || start;
              const pageCount = Math.max(1, end - start + 1);
              const actColor = act.color || ACT_PALETTE[idx % ACT_PALETTE.length];
              const isInvalidRange = end < start || start < 1;

              return (
                <div
                  key={act.id || idx}
                  className={`act-editor-card ${isInvalidRange ? 'has-error' : ''}`}
                >
                  {/* Top Row: Reorder, Name, Title, Page Range, Delete */}
                  <div className="act-editor-top-row">
                    <div className="act-reorder-cluster">
                      <button
                        type="button"
                        className="act-arrow-btn"
                        disabled={idx === 0}
                        onClick={() => handleMoveAct(idx, -1)}
                        title="Move Act earlier"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        className="act-arrow-btn"
                        disabled={idx === actList.length - 1}
                        onClick={() => handleMoveAct(idx, 1)}
                        title="Move Act later"
                      >
                        <ArrowDown size={12} />
                      </button>
                    </div>

                    <div className="act-id-wrapper">
                      <span
                        className="act-editor-id-badge"
                        style={{
                          borderColor: actColor,
                          color: actColor,
                          backgroundColor: `${actColor}15`
                        }}
                      >
                        {act.name || `Act ${idx + 1}`}
                      </span>
                    </div>

                    <div className="act-title-input-wrapper">
                      <input
                        type="text"
                        className="input-field act-title-input"
                        value={act.title || ''}
                        onChange={(e) => handleUpdateAct(idx, 'title', e.target.value)}
                        placeholder="Act title (e.g. The Setup, Turning Point)"
                      />
                    </div>

                    {/* Page Range Inputs */}
                    <div className="act-page-inputs-group">
                      <span className="act-page-label">PAGES</span>
                      <input
                        type="number"
                        min={1}
                        className="input-field act-page-num-input"
                        value={act.startPage}
                        onChange={(e) =>
                          handleUpdateAct(idx, 'startPage', parseInt(e.target.value, 10) || 1)
                        }
                        title="Start page"
                      />
                      <span className="act-page-range-dash">–</span>
                      <input
                        type="number"
                        min={1}
                        className="input-field act-page-num-input"
                        value={act.endPage}
                        onChange={(e) =>
                          handleUpdateAct(idx, 'endPage', parseInt(e.target.value, 10) || 1)
                        }
                        title="End page"
                      />
                      <span className="act-page-count-pill">{pageCount} pp.</span>
                    </div>

                    {/* Delete Act */}
                    <button
                      type="button"
                      className="act-delete-btn"
                      onClick={() => handleRemoveAct(idx)}
                      disabled={actList.length <= 1}
                      title={actList.length <= 1 ? 'At least one act is required' : 'Delete Act'}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Description / Summary Row */}
                  <div className="act-editor-desc-row">
                    <input
                      type="text"
                      className="input-field act-desc-input"
                      value={act.summary || ''}
                      onChange={(e) => handleUpdateAct(idx, 'summary', e.target.value)}
                      placeholder="Brief narrative goals and milestones in this act..."
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Another Act Button */}
          <button
            type="button"
            className="act-add-another-btn"
            onClick={handleAddAct}
          >
            <Plus size={15} />
            <span>Add Another Act</span>
          </button>
        </div>

        {/* Modal Footer */}
        <div className="beat-modal-footer">
          <button type="button" className="control-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="cta-btn primary"
            onClick={handleSave}
            disabled={validationErrors.length > 0}
            title={validationErrors.length > 0 ? 'Fix page range overlaps before saving' : 'Save Act Structure'}
          >
            Save Act Structure
          </button>
        </div>
      </div>
    </div>
  );
};
