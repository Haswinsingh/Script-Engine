import React, { useState, useEffect } from 'react';
import { X, User, Users, Clapperboard, Truck, DollarSign, Calendar, Shield, Link as LinkIcon } from 'lucide-react';

const CAST_CATEGORIES = [
  'Lead Actor',
  'Supporting Actor',
  'Character Actor',
  'Stunt Performer',
  'Background Artist',
  'Extra',
  'Voice Artist'
];

const CREW_DEPARTMENTS = [
  'Direction',
  'Production',
  'Assistant Direction',
  'Cinematography',
  'Camera',
  'Lighting',
  'Sound',
  'Art Department',
  'Costume & Wardrobe',
  'Makeup & Hair',
  'Editing',
  'VFX',
  'Post Production',
  'Transportation',
  'Security'
];

const VENDOR_CATEGORIES = [
  'Equipment Rentals',
  'Location Services',
  'Catering',
  'Transportation',
  'Accommodation',
  'Production Suppliers',
  'Other Vendors'
];

export const PersonModal = ({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  characters = [],
  scenes = []
}) => {
  const [personType, setPersonType] = useState('cast'); // 'cast', 'crew', 'vendor'

  const [formData, setFormData] = useState({
    name: '',
    photo: '',
    email: '',
    phone: '',
    address: '',
    status: 'Confirmed',

    // Cast
    characterName: '',
    characterDescription: '',
    characterType: 'Lead',
    actingCategory: 'Lead Actor',
    languagesText: '',
    skillsText: '',
    agentName: '',
    agentEmail: '',
    agentPhone: '',
    managerDetails: '',

    // Crew
    department: 'Direction',
    jobTitle: '',
    experience: '',
    specialization: '',
    assignedResponsibilities: '',

    // Vendor
    companyName: '',
    contactPerson: '',
    businessCategory: 'Equipment Rentals',
    website: '',
    servicesProvided: '',
    equipmentResources: '',
    quotationAmount: 0,
    agreedAmount: 0,
    paymentStatus: 'Pending',
    paymentTerms: 'Net 30',

    // Shared production details
    assignedScenes: [],
    shootDays: [],
    availabilityStartDate: '',
    availabilityEndDate: '',
    callTime: '07:00 AM',
    contractStatus: 'Signed',
    dailyRate: 0,
    totalCost: 0,
    notes: ''
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setPersonType(initialData.type || 'cast');
      setFormData({
        name: initialData.name || '',
        photo: initialData.photo || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        address: initialData.address || '',
        status: initialData.status || 'Confirmed',

        characterName: initialData.characterName || '',
        characterDescription: initialData.characterDescription || '',
        characterType: initialData.characterType || 'Lead',
        actingCategory: initialData.actingCategory || 'Lead Actor',
        languagesText: (initialData.languages || []).join(', '),
        skillsText: (initialData.skills || []).join(', '),
        agentName: initialData.agentName || '',
        agentEmail: initialData.agentEmail || '',
        agentPhone: initialData.agentPhone || '',
        managerDetails: initialData.managerDetails || '',

        department: initialData.department || 'Direction',
        jobTitle: initialData.jobTitle || '',
        experience: initialData.experience || '',
        specialization: initialData.specialization || '',
        assignedResponsibilities: initialData.assignedResponsibilities || '',

        companyName: initialData.companyName || '',
        contactPerson: initialData.contactPerson || '',
        businessCategory: initialData.businessCategory || 'Equipment Rentals',
        website: initialData.website || '',
        servicesProvided: initialData.servicesProvided || '',
        equipmentResources: initialData.equipmentResources || '',
        quotationAmount: initialData.quotationAmount || 0,
        agreedAmount: initialData.agreedAmount || 0,
        paymentStatus: initialData.paymentStatus || 'Pending',
        paymentTerms: initialData.paymentTerms || 'Net 30',

        assignedScenes: initialData.assignedScenes || [],
        shootDays: initialData.shootDays || [],
        availabilityStartDate: initialData.availabilityStartDate ? new Date(initialData.availabilityStartDate).toISOString().split('T')[0] : '',
        availabilityEndDate: initialData.availabilityEndDate ? new Date(initialData.availabilityEndDate).toISOString().split('T')[0] : '',
        callTime: initialData.callTime || '07:00 AM',
        contractStatus: initialData.contractStatus || 'Signed',
        dailyRate: initialData.dailyRate || 0,
        totalCost: initialData.totalCost || 0,
        notes: initialData.notes || ''
      });
    } else {
      setPersonType('cast');
      setFormData({
        name: '',
        photo: '',
        email: '',
        phone: '',
        address: '',
        status: 'Confirmed',
        characterName: '',
        characterDescription: '',
        characterType: 'Lead',
        actingCategory: 'Lead Actor',
        languagesText: 'English, Hindi',
        skillsText: '',
        agentName: '',
        agentEmail: '',
        agentPhone: '',
        managerDetails: '',
        department: 'Direction',
        jobTitle: '',
        experience: '',
        specialization: '',
        assignedResponsibilities: '',
        companyName: '',
        contactPerson: '',
        businessCategory: 'Equipment Rentals',
        website: '',
        servicesProvided: '',
        equipmentResources: '',
        quotationAmount: 0,
        agreedAmount: 0,
        paymentStatus: 'Pending',
        paymentTerms: 'Net 30',
        assignedScenes: ['Scene 1'],
        shootDays: ['Day 1'],
        availabilityStartDate: '',
        availabilityEndDate: '',
        callTime: '07:00 AM',
        contractStatus: 'Draft',
        dailyRate: 0,
        totalCost: 0,
        notes: ''
      });
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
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

  const handleToggleScene = (scNum) => {
    const scLabel = `Scene ${scNum}`;
    setFormData((prev) => {
      const exists = prev.assignedScenes.includes(scLabel);
      return {
        ...prev,
        assignedScenes: exists ? prev.assignedScenes.filter((s) => s !== scLabel) : [...prev.assignedScenes, scLabel]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }

    setSaving(true);
    setError('');

    const payload = {
      ...formData,
      type: personType,
      languages: formData.languagesText.split(',').map((s) => s.trim()).filter(Boolean),
      skills: formData.skillsText.split(',').map((s) => s.trim()).filter(Boolean)
    };

    try {
      await onSave(payload, Boolean(initialData));
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save person');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="catalog-modal-overlay" onClick={onClose}>
      <div className="catalog-modal-content" style={{ width: 720 }} onClick={(e) => e.stopPropagation()}>
        <div className="catalog-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <User size={20} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {initialData ? `Edit ${personType.toUpperCase()} Profile` : 'Add to Production Team'}
            </h3>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Type Selector (Cast / Crew / Vendor) */}
        {!initialData && (
          <div style={{ display: 'flex', gap: 10, padding: '14px 24px', background: 'rgba(0,0,0,0.15)', borderBottom: '1px solid var(--border-subtle, rgba(255,255,255,0.08))' }}>
            {[
              { id: 'cast', label: 'Cast Member', icon: User, desc: 'Actor, Lead, Stunt, Voice' },
              { id: 'crew', label: 'Crew Member', icon: Clapperboard, desc: 'Direction, Camera, Art, Sound' },
              { id: 'vendor', label: 'Vendor Partner', icon: Truck, desc: 'Equipment, Rental, Services' }
            ].map((t) => {
              const Icon = t.icon;
              const isSelected = personType === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPersonType(t.id)}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: isSelected ? 'rgba(0, 229, 255, 0.14)' : 'rgba(255, 255, 255, 0.03)',
                    border: isSelected ? '1px solid var(--color-cyan, #00E5FF)' : '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
                    color: isSelected ? 'var(--color-cyan, #00E5FF)' : 'var(--text-main)',
                    cursor: 'pointer',
                    transition: 'all 140ms ease'
                  }}
                >
                  <Icon size={18} />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>{t.label}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{t.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {error && (
          <div style={{ margin: '14px 24px 0 24px', padding: '10px 14px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 8, color: '#F87171', fontSize: '0.84rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="catalog-modal-body">
          {/* 1. CAST FORM */}
          {personType === 'cast' && (
            <div className="catalog-form-grid">
              <div className="catalog-form-group catalog-form-full">
                <label>Actor Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Aarav Singhania"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  required
                />
              </div>

              <div className="catalog-form-group">
                <label>Character Name (Screenplay Role)</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Aelia Vane / Kai"
                  value={formData.characterName}
                  onChange={(e) => handleChange('characterName', e.target.value)}
                  list="character-suggestions"
                />
                <datalist id="character-suggestions">
                  {characters.map((c, i) => (
                    <option key={i} value={c.name} />
                  ))}
                </datalist>
              </div>

              <div className="catalog-form-group">
                <label>Acting Category</label>
                <select value={formData.actingCategory} onChange={(e) => handleChange('actingCategory', e.target.value)}>
                  {CAST_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="catalog-form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="actor@talentagency.com"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 98200 12345"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Agent / Agency Name</label>
                <input
                  type="text"
                  placeholder="Apex Talent Agency"
                  value={formData.agentName}
                  onChange={(e) => handleChange('agentName', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Agent Contact (Email/Phone)</label>
                <input
                  type="text"
                  placeholder="agent@apexagency.com"
                  value={formData.agentEmail}
                  onChange={(e) => handleChange('agentEmail', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Daily Remuneration Rate (₹)</label>
                <input
                  type="number"
                  placeholder="15000"
                  value={formData.dailyRate}
                  onChange={(e) => handleChange('dailyRate', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Total Contract Value (₹)</label>
                <input
                  type="number"
                  placeholder="45000"
                  value={formData.totalCost}
                  onChange={(e) => handleChange('totalCost', e.target.value)}
                />
              </div>

              <div className="catalog-form-group catalog-form-full">
                <label>Assigned Screenplay Scenes</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 100, overflowY: 'auto', padding: 8, background: 'rgba(0,0,0,0.2)', borderRadius: 8 }}>
                  {scenes.length > 0 ? (
                    scenes.map((sc, i) => {
                      const scNum = sc.sceneNumber || i + 1;
                      const scLabel = `Scene ${scNum}`;
                      const isLinked = formData.assignedScenes.includes(scLabel);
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
                    ['Scene 1', 'Scene 2', 'Scene 8', 'Scene 12'].map((scLabel, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          const exists = formData.assignedScenes.includes(scLabel);
                          handleChange('assignedScenes', exists ? formData.assignedScenes.filter(s => s !== scLabel) : [...formData.assignedScenes, scLabel]);
                        }}
                        className={`catalog-btn ${formData.assignedScenes.includes(scLabel) ? 'primary' : 'secondary'}`}
                        style={{ height: 28, padding: '0 10px', fontSize: '0.78rem' }}
                      >
                        {scLabel}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div className="catalog-form-group catalog-form-full">
                <label>Scheduled Shoot Days</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6'].map((d) => {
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
                <label>Contract Status</label>
                <select value={formData.contractStatus} onChange={(e) => handleChange('contractStatus', e.target.value)}>
                  {['Draft', 'Sent', 'Signed', 'Pending', 'Terminated'].map((cs) => (
                    <option key={cs} value={cs}>{cs}</option>
                  ))}
                </select>
              </div>

              <div className="catalog-form-group">
                <label>Default Call Time</label>
                <input
                  type="text"
                  placeholder="06:30 AM"
                  value={formData.callTime}
                  onChange={(e) => handleChange('callTime', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* 2. CREW FORM */}
          {personType === 'crew' && (
            <div className="catalog-form-grid">
              <div className="catalog-form-group catalog-form-full">
                <label>Crew Member Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Suresh Nair"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  required
                />
              </div>

              <div className="catalog-form-group">
                <label>Department</label>
                <select value={formData.department} onChange={(e) => handleChange('department', e.target.value)}>
                  {CREW_DEPARTMENTS.filter(d => d !== 'All Crew').map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="catalog-form-group">
                <label>Job Title / Key Role</label>
                <input
                  type="text"
                  placeholder="e.g. Director of Photography / 1st AD / Gaffer"
                  value={formData.jobTitle}
                  onChange={(e) => handleChange('jobTitle', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="crew@production.in"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 98110 54321"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Daily Crew Rate (₹)</label>
                <input
                  type="number"
                  placeholder="20000"
                  value={formData.dailyRate}
                  onChange={(e) => handleChange('dailyRate', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Total Remuneration (₹)</label>
                <input
                  type="number"
                  placeholder="60000"
                  value={formData.totalCost}
                  onChange={(e) => handleChange('totalCost', e.target.value)}
                />
              </div>

              <div className="catalog-form-group catalog-form-full">
                <label>Scheduled Shoot Days</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6'].map((d) => {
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

              <div className="catalog-form-group catalog-form-full">
                <label>Assigned Responsibilities & Scope</label>
                <textarea
                  rows={2}
                  placeholder="Key responsibilities on set, special kit requirements..."
                  value={formData.assignedResponsibilities}
                  onChange={(e) => handleChange('assignedResponsibilities', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* 3. VENDOR FORM */}
          {personType === 'vendor' && (
            <div className="catalog-form-grid">
              <div className="catalog-form-group catalog-form-full">
                <label>Vendor / Company Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Prime Optics Rental Corp / HydroFX Dynamics"
                  value={formData.name}
                  onChange={(e) => {
                    handleChange('name', e.target.value);
                    handleChange('companyName', e.target.value);
                  }}
                  required
                />
              </div>

              <div className="catalog-form-group">
                <label>Primary Contact Person</label>
                <input
                  type="text"
                  placeholder="e.g. David Chen"
                  value={formData.contactPerson}
                  onChange={(e) => handleChange('contactPerson', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Business Category</label>
                <select value={formData.businessCategory} onChange={(e) => handleChange('businessCategory', e.target.value)}>
                  {VENDOR_CATEGORIES.filter(v => v !== 'All Vendors').map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="catalog-form-group">
                <label>Vendor Email</label>
                <input
                  type="email"
                  placeholder="rentals@primeoptics.com"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Vendor Phone</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Quoted Amount (₹)</label>
                <input
                  type="number"
                  value={formData.quotationAmount}
                  onChange={(e) => handleChange('quotationAmount', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Agreed PO Amount (₹)</label>
                <input
                  type="number"
                  value={formData.agreedAmount}
                  onChange={(e) => handleChange('agreedAmount', e.target.value)}
                />
              </div>

              <div className="catalog-form-group">
                <label>Payment Status</label>
                <select value={formData.paymentStatus} onChange={(e) => handleChange('paymentStatus', e.target.value)}>
                  <option value="Pending">Pending</option>
                  <option value="Partial">Partial</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>

              <div className="catalog-form-group">
                <label>Payment Terms</label>
                <input
                  type="text"
                  placeholder="50% advance, balance on wrap"
                  value={formData.paymentTerms}
                  onChange={(e) => handleChange('paymentTerms', e.target.value)}
                />
              </div>

              <div className="catalog-form-group catalog-form-full">
                <label>Services Provided & Equipment List</label>
                <textarea
                  rows={2}
                  placeholder="Cinema camera package, anamorphic primes, grip truck with generator..."
                  value={formData.servicesProvided}
                  onChange={(e) => handleChange('servicesProvided', e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="catalog-modal-footer">
            <button type="button" onClick={onClose} className="catalog-btn secondary" disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="catalog-btn primary" disabled={saving}>
              {saving ? 'Saving...' : initialData ? 'Save Changes' : `Add ${personType === 'cast' ? 'Cast Member' : personType === 'crew' ? 'Crew Member' : 'Vendor'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

