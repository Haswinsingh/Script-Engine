import React, { useState } from 'react';
import {
  X,
  Edit2,
  Trash2,
  Copy,
  Tag,
  DollarSign,
  Calendar,
  Layers,
  User,
  Paperclip,
  Clock,
  ExternalLink,
  Plus
} from 'lucide-react';

export const CatalogDetailsDrawer = ({
  item,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onDuplicate,
  onStatusChange,
  onAddSceneTag,
  scenes = []
}) => {
  const [selectedSceneToAdd, setSelectedSceneToAdd] = useState('');
  const [showTagScene, setShowTagScene] = useState(false);

  if (!isOpen || !item) return null;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);
  };

  const handleTagSceneSubmit = () => {
    if (!selectedSceneToAdd) return;
    onAddSceneTag(item, selectedSceneToAdd);
    setSelectedSceneToAdd('');
    setShowTagScene(false);
  };

  return (
    <div className="catalog-drawer-overlay" onClick={onClose}>
      <div className="catalog-drawer" onClick={(e) => e.stopPropagation()}>
        {/* Drawer Header */}
        <div className="catalog-drawer-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-cyan, #00E5FF)' }}>
                {item.category}
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>•</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {item.itemCode || 'NO REF'}
              </span>
            </div>
            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {item.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="catalog-drawer-body">
          {/* Reference Image Preview */}
          {item.referenceImages && item.referenceImages.length > 0 && (
            <div style={{ width: '100%', height: 200, borderRadius: 12, overflow: 'hidden', background: '#000', position: 'relative' }}>
              <img
                src={item.referenceImages[0]}
                alt={item.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </div>
          )}

          {/* Quick Status Control */}
          <div className="catalog-drawer-section">
            <span className="catalog-drawer-label">Production Status</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <select
                value={item.status}
                onChange={(e) => onStatusChange(item, e.target.value)}
                className="catalog-select"
                style={{ height: 34, fontSize: '0.84rem' }}
              >
                {['Required', 'Available', 'Purchased', 'Rented', 'Confirmed', 'In Use', 'Returned', 'Cancelled'].map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Priority: <strong style={{ color: item.priority === 'Critical' ? '#EF4444' : 'var(--text-main)' }}>{item.priority}</strong>
              </span>
            </div>
          </div>

          {/* Description */}
          {item.description && (
            <div className="catalog-drawer-section">
              <span className="catalog-drawer-label">Description & Context</span>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                {item.description}
              </p>
            </div>
          )}

          {/* Associated Scenes */}
          <div className="catalog-drawer-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="catalog-drawer-label">Linked Screenplay Scenes</span>
              <button
                type="button"
                onClick={() => setShowTagScene(!showTagScene)}
                style={{ background: 'transparent', border: 'none', color: 'var(--color-cyan, #00E5FF)', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
              >
                <Plus size={14} /> Tag Scene
              </button>
            </div>

            {showTagScene && (
              <div style={{ display: 'flex', gap: 6, margin: '6px 0' }}>
                <select
                  value={selectedSceneToAdd}
                  onChange={(e) => setSelectedSceneToAdd(e.target.value)}
                  className="catalog-select"
                  style={{ flex: 1, height: 32, fontSize: '0.8rem' }}
                >
                  <option value="">Select scene from script...</option>
                  {scenes.map((sc, i) => (
                    <option key={i} value={`Scene ${sc.sceneNumber || i + 1}`}>
                      Scene {sc.sceneNumber || i + 1}: {sc.heading || 'Scene'}
                    </option>
                  ))}
                  <option value="Scene 8">Scene 8: INT. CAFE</option>
                  <option value="Scene 12">Scene 12: EXT. ALLEY</option>
                  <option value="Scene 15">Scene 15: INT. LAB</option>
                </select>
                <button
                  type="button"
                  onClick={handleTagSceneSubmit}
                  className="catalog-btn primary"
                  style={{ height: 32, padding: '0 10px', fontSize: '0.78rem' }}
                >
                  Add
                </button>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(item.associatedScenes || []).length > 0 ? (
                item.associatedScenes.map((sc, i) => (
                  <span key={i} className="catalog-tag" style={{ padding: '4px 8px', fontSize: '0.82rem' }}>
                    {sc}
                  </span>
                ))
              ) : (
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Not tagged to any scenes yet.
                </span>
              )}
            </div>
          </div>

          {/* Shoot Days & Department */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="catalog-drawer-section">
              <span className="catalog-drawer-label">Shoot Days</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {(item.shootDays || []).length > 0 ? (
                  item.shootDays.map((d, i) => (
                    <span key={i} className="catalog-tag" style={{ color: 'var(--color-cyan, #00E5FF)' }}>
                      {d}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Unscheduled</span>
                )}
              </div>
            </div>

            <div className="catalog-drawer-section">
              <span className="catalog-drawer-label">Department</span>
              <span style={{ fontSize: '0.86rem', color: 'var(--text-main)', fontWeight: 500 }}>
                {item.responsibleDepartment || '—'}
              </span>
              {item.assignedPerson && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Assigned: {item.assignedPerson}
                </span>
              )}
            </div>
          </div>

          {/* Financial Breakdown */}
          <div className="catalog-drawer-section" style={{ background: 'rgba(0,0,0,0.2)', padding: 14, borderRadius: 10 }}>
            <span className="catalog-drawer-label" style={{ marginBottom: 6 }}>Financial & Budget Summary</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.84rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Estimated Cost: </span>
                <strong style={{ color: 'var(--color-cyan, #00E5FF)' }}>{formatCurrency(item.estimatedCost)}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Actual Spend: </span>
                <strong>{formatCurrency(item.actualCost)}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Rental Cost: </span>
                <span>{formatCurrency(item.rentalCost)}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Purchase Cost: </span>
                <span>{formatCurrency(item.purchaseCost)}</span>
              </div>
            </div>
            {item.vendor && (
              <div style={{ marginTop: 8, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Vendor: <strong style={{ color: 'var(--text-main)' }}>{item.vendor}</strong>
              </div>
            )}
          </div>

          {/* Attachments */}
          {item.attachments && item.attachments.length > 0 && (
            <div className="catalog-drawer-section">
              <span className="catalog-drawer-label">Documents & Receipts</span>
              {item.attachments.map((att, i) => (
                <a
                  key={i}
                  href={att.url || '#'}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.04)',
                    color: 'var(--text-main)',
                    textDecoration: 'none',
                    fontSize: '0.82rem'
                  }}
                >
                  <Paperclip size={14} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
                  <span style={{ flex: 1 }}>{att.name}</span>
                  <ExternalLink size={12} style={{ color: 'var(--text-muted)' }} />
                </a>
              ))}
            </div>
          )}

          {/* Production Notes */}
          {item.notes && (
            <div className="catalog-drawer-section">
              <span className="catalog-drawer-label">Production Notes</span>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.5, background: 'rgba(255,255,255,0.02)', padding: 10, borderRadius: 8 }}>
                {item.notes}
              </p>
            </div>
          )}

          {/* Activity Timeline */}
          {item.activityHistory && item.activityHistory.length > 0 && (
            <div className="catalog-drawer-section">
              <span className="catalog-drawer-label">Recent Activity</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {item.activityHistory.slice(0, 4).map((act, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, fontSize: '0.78rem' }}>
                    <Clock size={12} style={{ color: 'var(--text-muted)', flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{act.action}</span>
                      <span style={{ color: 'var(--text-muted)' }}> by {act.user} — {new Date(act.timestamp).toLocaleDateString()}</span>
                      {act.details && <div style={{ color: 'var(--text-muted)' }}>{act.details}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Drawer Actions Footer */}
        <div className="catalog-drawer-footer">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="catalog-btn secondary"
            style={{ flex: 1 }}
          >
            <Edit2 size={14} /> Edit Item
          </button>
          <button
            type="button"
            onClick={() => onDuplicate(item)}
            className="catalog-btn secondary"
            title="Duplicate asset"
          >
            <Copy size={14} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="catalog-btn danger"
            title="Delete asset"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

