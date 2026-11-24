import React, { useState, useEffect } from 'react';
import { X, Plus, Package, DollarSign, Calendar, Film, User, Tag, Image, Paperclip } from 'lucide-react';

const CATEGORIES = [
  'Props',
  'Wardrobe',
  'Locations',
  'Vehicles',
  'Equipment',
  'Animals',
  'Special Effects (SFX)',
  'Visual Effects (VFX)',
  'Set Dressing',
  'Makeup & Hair',
  'Miscellaneous'
];

const STATUS_OPTIONS = [
  'Required',
  'Available',
  'Purchased',
  'Rented',
  'Confirmed',
  'In Use',
  'Returned',
  'Cancelled'
];

const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Critical'];

export const CatalogItemModal = ({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  scenes = [],
  characters = []
}) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Props',
    description: '',
    itemCode: '',
    priority: 'Medium',
    status: 'Required',
    associatedScenes: [],
    associatedCharacters: [],
    shootDays: [],
    requiredDate: '',
    quantity: 1,
    responsibleDepartment: 'Art Department',
    assignedPerson: '',
    estimatedCost: 0,
    actualCost: 0,
    rentalCost: 0,
    purchaseCost: 0,
    budgetAccount: 'Production Assets',
    subAccount: '',
    vendor: '',
    notes: '',
    referenceImagesText: '',
    attachmentName: '',
    attachmentUrl: ''
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('general'); // 'general', 'production', 'financial', 'additional'

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        category: initialData.category || 'Props',
        description: initialData.description || '',
        itemCode: initialData.itemCode || '',
        priority: initialData.priority || 'Medium',
        status: initialData.status || 'Required',
        associatedScenes: initialData.associatedScenes || [],
        associatedCharacters: initialData.associatedCharacters || [],
        shootDays: initialData.shootDays || [],
        requiredDate: initialData.requiredDate ? new Date(initialData.requiredDate).toISOString().split('T')[0] : '',
        quantity: initialData.quantity || 1,
        responsibleDepartment: initialData.responsibleDepartment || 'Art Department',
        assignedPerson: initialData.assignedPerson || '',
        estimatedCost: initialData.estimatedCost || 0,
        actualCost: initialData.actualCost || 0,
        rentalCost: initialData.rentalCost || 0,
        purchaseCost: initialData.purchaseCost || 0,
        budgetAccount: initialData.budgetAccount || 'Production Assets',
        subAccount: initialData.subAccount || '',
        vendor: initialData.vendor || '',
        notes: initialData.notes || '',
        referenceImagesText: (initialData.referenceImages || []).join('\n'),
        attachmentName: initialData.attachments?.[0]?.name || '',
        attachmentUrl: initialData.attachments?.[0]?.url || ''
      });
    } else {
      setFormData({
        name: '',
        category: 'Props',
        description: '',
        itemCode: `ITEM-${Math.floor(1000 + Math.random() * 9000)}`,
        priority: 'Medium',
        status: 'Required',
        associatedScenes: [],
        associatedCharacters: [],
        shootDays: ['Day 1'],
        requiredDate: '',
        quantity: 1,
        responsibleDepartment: 'Art Department',
        assignedPerson: '',
        estimatedCost: 0,
        actualCost: 0,
        rentalCost: 0,
        purchaseCost: 0,
        budgetAccount: 'Production Assets',
        subAccount: '',
        vendor: '',
        notes: '',
        referenceImagesText: '',
        attachmentName: '',
        attachmentUrl: ''
      });
    }
    setError('');
    setActiveTab('general');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleToggleScene = (scNum) => {
    const scLabel = `Scene ${scNum}`;
    setFormData((prev) => {
      const exists = prev.associatedScenes.includes(scLabel);
      return {
        ...prev,
        associatedScenes: exists
          ? prev.associatedScenes.filter((s) => s !== scLabel)
          : [...prev.associatedScenes, scLabel]
      };
    });
  };

  const handleToggleShootDay = (day) => {
    setFormData((prev) => {
      const exists = prev.shootDays.includes(day);
      return {
        ...prev,
        shootDays: exists ? prev.shootDays.filter((d) => d !== day) : [...prev.shootDays, day]
      };
    });
  };

  const handleToggleCharacter = (charName) => {
    setFormData((prev) => {
      const exists = prev.associatedCharacters.includes(charName);
      return {
        ...prev,
        associatedCharacters: exists
          ? prev.associatedCharacters.filter((c) => c !== charName)
          : [...prev.associatedCharacters, charName]
      };
    });
  };

  const handleSubmit = async (e, addAnother = false) => {
    if (e) e.preventDefault();
    if (!formData.name.trim()) {
      setError('Item name is required');
      setActiveTab('general');
      return;
    }

    setSaving(true);
    setError('');

    const payload = {
      ...formData,
      referenceImages: formData.referenceImagesText
        .split('\n')
        .map((url) => url.trim())
        .filter(Boolean),
      attachments: formData.attachmentUrl
        ? [{ name: formData.attachmentName || 'Attachment', url: formData.attachmentUrl }]
        : []
    };

    try {
      await onSave(payload, Boolean(initialData));
      if (addAnother) {
        setFormData((prev) => ({
          ...prev,
          name: '',
          itemCode: `ITEM-${Math.floor(1000 + Math.random() * 9000)}`,
          description: '',
          notes: '',
          estimatedCost: 0,
          actualCost: 0
        }));
        setActiveTab('general');
      } else {
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to save catalog item');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="catalog-modal-overlay" onClick={onClose}>
      <div className="catalog-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="catalog-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Package size={20} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {initialData ? 'Edit Production Asset' : 'Create New Production Asset'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle, rgba(255,255,255,0.08))', padding: '0 24px', background: 'rgba(0,0,0,0.1)' }}>
          {[
            { id: 'general', label: '1. General Info' },
            { id: 'production', label: '2. Production & Scenes' },
            { id: 'financial', label: '3. Financials & Budget' },
            { id: 'additional', label: '4. Images & Notes' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab.id ? '2px solid var(--color-cyan, #00E5FF)' : '2px solid transparent',
                color: activeTab === tab.id ? 'var(--color-cyan, #00E5FF)' : 'var(--text-muted)',
                fontWeight: activeTab === tab.id ? 600 : 500,
                padding: '12px 14px',
                fontSize: '0.82rem',
                cursor: 'pointer',
                transition: 'all 140ms ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div style={{ margin: '14px 24px 0 24px', padding: '10px 14px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 8, color: '#F87171', fontSize: '0.84rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={(e) => handleSubmit(e, false)} className="catalog-modal-body">
          {/* TAB 1: GENERAL INFO */}
          {activeTab === 'general' && (
            <div className="catalog-form-grid">
              <div className="catalog-form-group catalog-form-full">
                <label>Item Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Vintage Desk Lamp / Hero Weapon / Police Cruiser"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  required
                />
              </div>

              <div className="catalog-form-group">
                <label>Category</label>
                <select value={formData.category} onChange={(e) => handleChange('category', e.target.value)}>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="catalog-form-group">
                <label>Item Code / Ref ID</label>
                <input
                  type="text"
                  placeholder="PROP-001"
                  value={formData.itemCode}
                  onChange={(e) => handleChange('itemCode', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Status</label>
                <select value={formData.status} onChange={(e) => handleChange('status', e.target.value)}>
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="catalog-form-group">
                <label>Priority</label>
                <select value={formData.priority} onChange={(e) => handleChange('priority', e.target.value)}>
                  {PRIORITY_OPTIONS.map((pr) => (
                    <option key={pr} value={pr}>{pr}</option>
                  ))}
                </select>
              </div>

              <div className="catalog-form-group catalog-form-full">
                <label>Description & Story Context</label>
                <textarea
                  rows={3}
                  placeholder="Detailed description, visual appearance, script notes..."
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTION & SCENES */}
          {activeTab === 'production' && (
            <div className="catalog-form-grid">
              <div className="catalog-form-group catalog-form-full">
                <label>Linked Screenplay Scenes</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 110, overflowY: 'auto', padding: 8, background: 'rgba(0,0,0,0.2)', borderRadius: 8 }}>
                  {scenes.length > 0 ? (
                    scenes.map((sc, i) => {
                      const scNum = sc.sceneNumber || i + 1;
                      const scLabel = `Scene ${scNum}`;
                      const isLinked = formData.associatedScenes.includes(scLabel);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleToggleScene(scNum)}
                          className={`catalog-btn ${isLinked ? 'primary' : 'secondary'}`}
                          style={{ height: 28, padding: '0 10px', fontSize: '0.78rem' }}
                        >
                          {scLabel}
                        </button>
                      );
                    })
                  ) : (
                    ['Scene 1', 'Scene 2', 'Scene 8', 'Scene 12', 'Scene 15'].map((scLabel, i) => {
                      const isLinked = formData.associatedScenes.includes(scLabel);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            const exists = formData.associatedScenes.includes(scLabel);
                            handleChange('associatedScenes', exists ? formData.associatedScenes.filter(s => s !== scLabel) : [...formData.associatedScenes, scLabel]);
                          }}
                          className={`catalog-btn ${isLinked ? 'primary' : 'secondary'}`}
                          style={{ height: 28, padding: '0 10px', fontSize: '0.78rem' }}
                        >
                          {scLabel}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="catalog-form-group catalog-form-full">
                <label>Scheduled Shoot Days</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'].map((d) => {
                    const isLinked = formData.shootDays.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => handleToggleShootDay(d)}
                        className={`catalog-btn ${isLinked ? 'primary' : 'secondary'}`}
                        style={{ height: 28, padding: '0 10px', fontSize: '0.78rem' }}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="catalog-form-group">
                <label>Responsible Department</label>
                <input
                  type="text"
                  placeholder="e.g. Art Department / Wardrobe / SFX"
                  value={formData.responsibleDepartment}
                  onChange={(e) => handleChange('responsibleDepartment', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Assigned Person</label>
                <input
                  type="text"
                  placeholder="e.g. Meera Sen / Prop Master"
                  value={formData.assignedPerson}
                  onChange={(e) => handleChange('assignedPerson', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => handleChange('quantity', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Required Date</label>
                <input
                  type="date"
                  value={formData.requiredDate}
                  onChange={(e) => handleChange('requiredDate', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* TAB 3: FINANCIALS & BUDGET */}
          {activeTab === 'financial' && (
            <div className="catalog-form-grid">
              <div className="catalog-form-group">
                <label>Estimated Cost (₹)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.estimatedCost}
                  onChange={(e) => handleChange('estimatedCost', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Actual Cost (₹)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.actualCost}
                  onChange={(e) => handleChange('actualCost', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Rental Cost (₹)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.rentalCost}
                  onChange={(e) => handleChange('rentalCost', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Purchase Cost (₹)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.purchaseCost}
                  onChange={(e) => handleChange('purchaseCost', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Budget Account</label>
                <input
                  type="text"
                  placeholder="e.g. Production Assets / Art Dept"
                  value={formData.budgetAccount}
                  onChange={(e) => handleChange('budgetAccount', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Vendor / Supplier</label>
                <input
                  type="text"
                  placeholder="e.g. Prime Optics / CineWardrobe"
                  value={formData.vendor}
                  onChange={(e) => handleChange('vendor', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* TAB 4: ADDITIONAL & NOTES */}
          {activeTab === 'additional' && (
            <div className="catalog-form-grid">
              <div className="catalog-form-group catalog-form-full">
                <label>Reference Image URLs (one per line)</label>
                <textarea
                  rows={2}
                  placeholder="https://images.unsplash.com/photo-..."
                  value={formData.referenceImagesText}
                  onChange={(e) => handleChange('referenceImagesText', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Attachment Document Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rental Agreement / Receipt"
                  value={formData.attachmentName}
                  onChange={(e) => handleChange('attachmentName', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Attachment File URL</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={formData.attachmentUrl}
                  onChange={(e) => handleChange('attachmentUrl', e.target.value)}
                />
              </div>

              <div className="catalog-form-group catalog-form-full">
                <label>Production Notes & Handling Instructions</label>
                <textarea
                  rows={3}
                  placeholder="Special storage, handling, fragility, or safety instructions..."
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="catalog-modal-footer">
            <button type="button" onClick={onClose} className="catalog-btn secondary" disabled={saving}>
              Cancel
            </button>
            {!initialData && (
              <button
                type="button"
                onClick={(e) => handleSubmit(e, true)}
                className="catalog-btn secondary"
                disabled={saving}
              >
                Save & Add Another
              </button>
            )}
            <button type="submit" className="catalog-btn primary" disabled={saving}>
              {saving ? 'Saving...' : initialData ? 'Save Changes' : 'Save Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

