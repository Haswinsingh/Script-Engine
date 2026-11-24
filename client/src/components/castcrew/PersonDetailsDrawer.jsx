import React, { useState } from 'react';
import {
  X,
  Edit2,
  Trash2,
  Mail,
  Phone,
  Calendar,
  Layers,
  User,
  DollarSign,
  Briefcase,
  FileText,
  Link as LinkIcon,
  Shield,
  Building,
  CheckCircle2,
  Clock,
  Plus,
  Paperclip
} from 'lucide-react';

export const PersonDetailsDrawer = ({
  person,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onLinkCharacter,
  onStatusChange,
  characters = [],
  scenes = []
}) => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, schedule, financials, documents

  if (!isOpen || !person) return null;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const isCast = person.type === 'cast';
  const isCrew = person.type === 'crew';
  const isVendor = person.type === 'vendor';

  return (
    <div className="catalog-drawer-overlay" onClick={onClose}>
      <div className="catalog-drawer" onClick={(e) => e.stopPropagation()} style={{ width: 480 }}>
        {/* Drawer Header */}
        <div className="catalog-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {person.photo ? (
              <img
                src={person.photo}
                alt={person.name}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--color-cyan, #00E5FF)'
                }}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ) : (
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: isCast ? 'rgba(168, 85, 247, 0.2)' : isCrew ? 'rgba(0, 229, 255, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isCast ? '#C084FC' : isCrew ? '#00E5FF' : '#FBBF24',
                  fontWeight: 700,
                  fontSize: '1.2rem',
                  border: '1.5px solid currentColor'
                }}
              >
                {person.name?.charAt(0) || 'P'}
              </div>
            )}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span className={`type-pill ${person.type}`}>
                  {person.type?.toUpperCase()}
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>•</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {isCast ? (person.actingCategory || 'Actor') : isCrew ? (person.department || 'Crew') : (person.businessCategory || 'Vendor')}
                </span>
              </div>
              <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {person.name}
              </h2>
              {isCast && person.characterName && (
                <div style={{ fontSize: '0.82rem', color: '#C084FC', fontWeight: 600, marginTop: 2 }}>
                  as "{person.characterName}"
                </div>
              )}
              {isCrew && person.jobTitle && (
                <div style={{ fontSize: '0.82rem', color: '#00E5FF', fontWeight: 600, marginTop: 2 }}>
                  {person.jobTitle}
                </div>
              )}
              {isVendor && person.companyName && (
                <div style={{ fontSize: '0.82rem', color: '#FBBF24', fontWeight: 600, marginTop: 2 }}>
                  {person.companyName}
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab navigation */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
          padding: '0 20px',
          background: 'rgba(0,0,0,0.1)'
        }}>
          {['overview', 'schedule', 'financials', 'documents'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '10px 14px',
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab ? '2px solid var(--color-cyan, #00E5FF)' : '2px solid transparent',
                color: activeTab === tab ? 'var(--color-cyan, #00E5FF)' : 'var(--text-muted)',
                fontWeight: activeTab === tab ? 600 : 500,
                fontSize: '0.82rem',
                textTransform: 'capitalize',
                cursor: 'pointer'
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Drawer Body */}
        <div className="catalog-drawer-body">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              {/* Quick Status Control */}
              <div className="catalog-drawer-section">
                <span className="catalog-drawer-label">Production Status</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <select
                    value={person.status || 'Confirmed'}
                    onChange={(e) => onStatusChange && onStatusChange(person, e.target.value)}
                    className="catalog-select"
                    style={{ height: 34, fontSize: '0.84rem', flex: 1 }}
                  >
                    {['Confirmed', 'Pending', 'On Hold', 'Active', 'Wrapped', 'Cancelled'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  {isCast && (
                    <button
                      type="button"
                      className="catalog-btn secondary"
                      onClick={() => onLinkCharacter && onLinkCharacter(person)}
                      style={{ fontSize: '0.78rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                      <LinkIcon size={14} /> Link Role
                    </button>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div className="catalog-drawer-section">
                <span className="catalog-drawer-label">Direct Contact Details</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {person.phone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem' }}>
                      <Phone size={15} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
                      <a href={`tel:${person.phone}`} style={{ color: 'var(--text-main)', textDecoration: 'none' }}>
                        {person.phone}
                      </a>
                    </div>
                  )}
                  {person.email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem' }}>
                      <Mail size={15} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
                      <a href={`mailto:${person.email}`} style={{ color: 'var(--text-main)', textDecoration: 'none' }}>
                        {person.email}
                      </a>
                    </div>
                  )}
                  {person.address && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <Building size={15} style={{ marginTop: 2, flexShrink: 0 }} />
                      <span>{person.address}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* CAST: Character & Agent info */}
              {isCast && (
                <>
                  <div className="catalog-drawer-section">
                    <span className="catalog-drawer-label">Screenplay Character Assignment</span>
                    <div style={{
                      padding: '12px 14px',
                      background: 'rgba(168, 85, 247, 0.08)',
                      border: '1px solid rgba(168, 85, 247, 0.25)',
                      borderRadius: 10
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#C084FC' }}>
                            {person.characterName || 'No Character Assigned'}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                            {person.characterType || 'Unassigned'} • {person.actingCategory || 'Performer'}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="catalog-btn secondary"
                          style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                          onClick={() => onLinkCharacter && onLinkCharacter(person)}
                        >
                          Change
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Agent / Agency Info */}
                  {(person.agency || person.agentName) && (
                    <div className="catalog-drawer-section">
                      <span className="catalog-drawer-label">Talent Agency & Representation</span>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.6 }}>
                        {person.agency && <div><strong>Agency:</strong> {person.agency}</div>}
                        {person.agentName && <div><strong>Agent:</strong> {person.agentName}</div>}
                        {person.agentPhone && <div><strong>Phone:</strong> {person.agentPhone}</div>}
                        {person.agentEmail && <div><strong>Email:</strong> {person.agentEmail}</div>}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* CREW: Department & Qualifications */}
              {isCrew && (
                <div className="catalog-drawer-section">
                  <span className="catalog-drawer-label">Crew Department Details</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: '0.85rem' }}>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Department</div>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{person.department || '—'}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Role</div>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{person.jobTitle || '—'}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Experience</div>
                      <div>{person.experience || '—'}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Kit Included</div>
                      <div>{person.kitRentalIncluded ? `Yes (${formatCurrency(person.kitRentalFee)})` : 'No'}</div>
                    </div>
                  </div>
                  {person.responsibilities && (
                    <div style={{ marginTop: 10, fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                      <strong>Key Responsibilities:</strong> {person.responsibilities}
                    </div>
                  )}
                </div>
              )}

              {/* VENDOR: Business info */}
              {isVendor && (
                <div className="catalog-drawer-section">
                  <span className="catalog-drawer-label">Vendor Company & Contract</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: '0.85rem' }}>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Company</div>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{person.companyName || '—'}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Category</div>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{person.businessCategory || '—'}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>GST / Tax ID</div>
                      <div>{person.gstNumber || 'Not provided'}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Payment Status</div>
                      <div style={{ fontWeight: 600, color: person.paymentStatus === 'Paid' ? '#10B981' : '#F59E0B' }}>
                        {person.paymentStatus || 'Pending'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Notes */}
              {person.notes && (
                <div className="catalog-drawer-section">
                  <span className="catalog-drawer-label">Production Notes</span>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                    {person.notes}
                  </p>
                </div>
              )}
            </>
          )}

          {/* SCHEDULE TAB */}
          {activeTab === 'schedule' && (
            <>
              {/* Shoot Days */}
              <div className="catalog-drawer-section">
                <span className="catalog-drawer-label">
                  Scheduled Shoot Days ({person.shootDays?.length || 0})
                </span>
                {person.shootDays && person.shootDays.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {person.shootDays.map((day) => (
                      <span
                        key={day}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 8,
                          background: 'rgba(0, 229, 255, 0.12)',
                          border: '1px solid rgba(0, 229, 255, 0.3)',
                          color: 'var(--color-cyan, #00E5FF)',
                          fontSize: '0.8rem',
                          fontWeight: 600
                        }}
                      >
                        Day {day}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    No specific shoot days assigned yet.
                  </p>
                )}
              </div>

              {/* Assigned Scenes (for Cast) */}
              {isCast && (
                <div className="catalog-drawer-section">
                  <span className="catalog-drawer-label">
                    Assigned Screenplay Scenes ({person.assignedScenes?.length || 0})
                  </span>
                  {person.assignedScenes && person.assignedScenes.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {person.assignedScenes.map((sc) => (
                        <span
                          key={sc}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 6,
                            background: 'rgba(168, 85, 247, 0.12)',
                            border: '1px solid rgba(168, 85, 247, 0.3)',
                            color: '#C084FC',
                            fontSize: '0.78rem',
                            fontWeight: 600
                          }}
                        >
                          {sc}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      No screenplay scenes linked yet.
                    </p>
                  )}
                </div>
              )}

              {/* Availability window */}
              <div className="catalog-drawer-section">
                <span className="catalog-drawer-label">Contracted Availability Dates</span>
                {person.availability && person.availability.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {person.availability.map((av, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          fontSize: '0.82rem',
                          padding: '8px 12px',
                          background: 'rgba(255, 255, 255, 0.04)',
                          borderRadius: 8
                        }}
                      >
                        <Calendar size={14} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
                        <span>
                          {av.startDate ? new Date(av.startDate).toLocaleDateString() : '—'} to{' '}
                          {av.endDate ? new Date(av.endDate).toLocaleDateString() : '—'}
                        </span>
                        <span style={{
                          marginLeft: 'auto',
                          fontSize: '0.72rem',
                          color: av.status === 'Available' ? '#10B981' : '#F59E0B'
                        }}>
                          {av.status || 'Available'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Fully open availability on contracted shoot dates.
                  </p>
                )}
              </div>
            </>
          )}

          {/* FINANCIALS TAB */}
          {activeTab === 'financials' && (
            <>
              <div className="catalog-drawer-section">
                <span className="catalog-drawer-label">Budget & Remuneration Details</span>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 12,
                  padding: 16,
                  background: 'rgba(0,0,0,0.2)',
                  borderRadius: 12,
                  border: '1px solid var(--border-subtle, rgba(255,255,255,0.08))'
                }}>
                  {isCast && (
                    <>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Daily Shoot Rate</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                          {formatCurrency(person.dailyRate)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Total Contract Value</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-cyan, #00E5FF)' }}>
                          {formatCurrency(person.contractAmount || (person.dailyRate * (person.shootDays?.length || 1)))}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Overtime Rate (hr)</div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                          {formatCurrency(person.overtimeRate || 0)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Per Diem (Daily)</div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                          {formatCurrency(person.perDiem || 0)}
                        </div>
                      </div>
                    </>
                  )}

                  {isCrew && (
                    <>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Daily Crew Rate</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                          {formatCurrency(person.dailyRate)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Total Cost Estimate</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-cyan, #00E5FF)' }}>
                          {formatCurrency(person.totalCost || (person.dailyRate * (person.shootDays?.length || 1)))}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Kit Rental Fee</div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                          {formatCurrency(person.kitRentalFee || 0)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Scheduled Days</div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                          {person.shootDays?.length || 0} Days
                        </div>
                      </div>
                    </>
                  )}

                  {isVendor && (
                    <>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Quotation Amount</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                          {formatCurrency(person.quotationAmount)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Agreed Amount</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FBBF24' }}>
                          {formatCurrency(person.agreedAmount)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Payment Status</div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: person.paymentStatus === 'Paid' ? '#10B981' : '#F59E0B' }}>
                          {person.paymentStatus || 'Pending'}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Payment Terms</div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                          {person.paymentTerms || 'Net 30'}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          )}

          {/* DOCUMENTS TAB */}
          {activeTab === 'documents' && (
            <>
              <div className="catalog-drawer-section">
                <span className="catalog-drawer-label">Production Contracts & Attachments</span>
                {person.documents && person.documents.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {person.documents.map((doc, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          background: 'rgba(255,255,255,0.04)',
                          borderRadius: 8,
                          fontSize: '0.84rem'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <Paperclip size={16} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{doc.title || `Document #${idx + 1}`}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{doc.fileType || 'PDF File'}</div>
                          </div>
                        </div>
                        {doc.url && (
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'var(--color-cyan, #00E5FF)', fontSize: '0.75rem', textDecoration: 'none' }}
                          >
                            View
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    No signed contracts or tax documents uploaded yet.
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer Actions */}
        <div className="catalog-drawer-footer">
          <button
            type="button"
            className="catalog-btn danger"
            onClick={() => onDelete(person)}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Trash2 size={16} /> Delete
          </button>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="catalog-btn secondary"
              onClick={() => onEdit(person)}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Edit2 size={16} /> Edit Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

