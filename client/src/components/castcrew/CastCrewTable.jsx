import React, { useState } from 'react';
import {
  MoreVertical,
  Edit2,
  Trash2,
  Eye,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Link as LinkIcon
} from 'lucide-react';

export const CastCrewTable = ({
  people = [],
  loading = false,
  selectedIds = [],
  onToggleSelect,
  onSelectAll,
  onPersonClick,
  onEditPerson,
  onDeletePerson,
  onLinkCharacter,
  sortField,
  sortOrder,
  onSort,
  viewMode = 'table'
}) => {
  const [activeMenuId, setActiveMenuId] = useState(null);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
      case 'active':
        return 'available';
      case 'pending':
        return 'rented';
      case 'on hold':
        return 'inuse';
      default:
        return 'cancelled';
    }
  };

  const allSelected = people.length > 0 && selectedIds.length === people.length;

  if (loading) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ display: 'inline-block', width: 32, height: 32, border: '3px solid rgba(0,229,255,0.2)', borderTopColor: 'var(--color-cyan)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ marginTop: 14, fontSize: '0.88rem' }}>Loading production directory...</p>
      </div>
    );
  }

  if (!people.length) {
    return (
      <div className="catalog-empty-state">
        <div className="catalog-empty-icon">
          <Eye size={28} />
        </div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: 6 }}>
          No cast or crew members added yet
        </h3>
        <p style={{ maxWidth: 420, fontSize: '0.85rem', lineHeight: 1.5 }}>
          Start building your production team by adding actors, key department crew, or equipment and location vendors.
        </p>
      </div>
    );
  }

  // Grid / Cards View
  if (viewMode === 'grid') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
        {people.map((person) => {
          const isSelected = selectedIds.includes(person._id);
          const roleText = person.type === 'cast'
            ? `Played as: ${person.characterName || 'Unassigned'}`
            : person.type === 'crew'
            ? person.jobTitle || person.department
            : person.servicesProvided || person.companyName;

          return (
            <div
              key={person._id}
              onClick={() => onPersonClick(person)}
              style={{
                background: isSelected ? 'rgba(0, 229, 255, 0.08)' : 'var(--clay-bg-surface, rgba(11,21,40,0.7))',
                border: isSelected ? '1px solid var(--color-cyan)' : '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
                borderRadius: 'var(--clay-radius-md, 14px)',
                padding: '16px',
                cursor: 'pointer',
                transition: 'all 160ms ease',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.4)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="checkbox"
                  checked={isSelected}
                  onClick={(e) => e.stopPropagation()}
                  onChange={() => onToggleSelect(person._id)}
                  style={{ cursor: 'pointer', width: 16, height: 16 }}
                />
                <img
                  src={person.photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(person.name)}`}
                  alt={person.name}
                  className="castcrew-avatar-thumb"
                  onError={(e) => { e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(person.name)}`; }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {person.name}
                    </h4>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <span className={`type-pill ${person.type}`}>{person.type}</span>
                    <span>{person.department || person.actingCategory || person.businessCategory || ''}</span>
                  </div>
                </div>
                <span className={`status-pill ${getStatusClass(person.status)}`}>
                  {person.status}
                </span>
              </div>

              <div style={{ fontSize: '0.84rem', color: 'var(--color-cyan)', fontWeight: 600, borderLeft: '2px solid var(--color-cyan)', paddingLeft: 8 }}>
                {roleText}
              </div>

              {/* Contact info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {person.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Mail size={12} /> <span>{person.email}</span>
                  </div>
                )}
                {person.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Phone size={12} /> <span>{person.phone}</span>
                  </div>
                )}
              </div>

              {/* Shoot Days Tags */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 10 }}>
                {(person.shootDays || []).slice(0, 3).map((sd, i) => (
                  <span key={i} className="catalog-tag" style={{ color: 'var(--color-cyan)' }}>{sd}</span>
                ))}
                {(person.shootDays || []).length > 3 && (
                  <span className="catalog-tag">+{person.shootDays.length - 3}</span>
                )}
                {(!person.shootDays || person.shootDays.length === 0) && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No shoot days assigned</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Table View
  return (
    <div className="catalog-table-container">
      <table className="catalog-table">
        <thead>
          <tr>
            <th style={{ width: 40, textAlign: 'center' }}>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onSelectAll}
                style={{ cursor: 'pointer', width: 16, height: 16 }}
              />
            </th>
            <th style={{ width: 48, textAlign: 'center' }}>Photo</th>
            <th className="sortable" onClick={() => onSort('name')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>Name</span>
                {sortField === 'name' && (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </div>
            </th>
            <th>Type</th>
            <th className="sortable" onClick={() => onSort('department')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>Department / Category</span>
                {sortField === 'department' && (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </div>
            </th>
            <th>Character / Job Role</th>
            <th>Contact</th>
            <th>Shoot Days</th>
            <th className="sortable" onClick={() => onSort('status')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>Status</span>
                {sortField === 'status' && (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </div>
            </th>
            <th style={{ width: 70, textAlign: 'center' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {people.map((person) => {
            const isSelected = selectedIds.includes(person._id);
            const role = person.type === 'cast'
              ? (person.characterName ? `Character: ${person.characterName}` : 'No Character Linked')
              : person.type === 'crew'
              ? person.jobTitle || 'Crew Specialist'
              : person.servicesProvided || 'Vendor Partner';

            return (
              <tr
                key={person._id}
                className={isSelected ? 'selected' : ''}
                onClick={() => onPersonClick(person)}
              >
                <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelect(person._id)}
                    style={{ cursor: 'pointer', width: 16, height: 16 }}
                  />
                </td>
                <td style={{ textAlign: 'center' }}>
                  <img
                    src={person.photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(person.name)}`}
                    alt={person.name}
                    className="castcrew-avatar-thumb"
                    onError={(e) => { e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(person.name)}`; }}
                  />
                </td>
                <td>
                  <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{person.name}</div>
                  {person.companyName && person.type === 'vendor' && (
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{person.companyName}</div>
                  )}
                </td>
                <td>
                  <span className={`type-pill ${person.type}`}>{person.type}</span>
                </td>
                <td>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {person.department || person.actingCategory || person.businessCategory || '—'}
                  </span>
                </td>
                <td>
                  <div style={{ fontSize: '0.84rem', fontWeight: person.type === 'cast' ? 600 : 500, color: person.type === 'cast' ? 'var(--color-cyan)' : 'var(--text-main)' }}>
                    {role}
                  </div>
                </td>
                <td>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {person.email && <div>{person.email}</div>}
                    {person.phone && <div>{person.phone}</div>}
                    {!person.email && !person.phone && '—'}
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                    {(person.shootDays || []).length > 0 ? (
                      person.shootDays.map((sd, i) => (
                        <span key={i} className="catalog-tag" style={{ color: 'var(--color-cyan)' }}>
                          {sd}
                        </span>
                      ))
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>—</span>
                    )}
                  </div>
                </td>
                <td>
                  <span className={`status-pill ${getStatusClass(person.status)}`}>
                    {person.status}
                  </span>
                </td>
                <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <button
                      type="button"
                      onClick={() => setActiveMenuId(activeMenuId === person._id ? null : person._id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '4px',
                        borderRadius: '6px'
                      }}
                    >
                      <MoreVertical size={16} />
                    </button>

                    {activeMenuId === person._id && (
                      <div
                        style={{
                          position: 'absolute',
                          right: 0,
                          top: '100%',
                          width: 160,
                          background: 'var(--clay-bg-surface, #0B1528)',
                          border: '1px solid var(--border-subtle, rgba(255,255,255,0.12))',
                          borderRadius: '8px',
                          boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                          zIndex: 20,
                          padding: '4px 0',
                          display: 'flex',
                          flexDirection: 'column'
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => { onPersonClick(person); setActiveMenuId(null); }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '8px 12px',
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-main)',
                            fontSize: '0.82rem',
                            cursor: 'pointer',
                            textAlign: 'left'
                          }}
                        >
                          <Eye size={14} /> View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => { onEditPerson(person); setActiveMenuId(null); }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '8px 12px',
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-main)',
                            fontSize: '0.82rem',
                            cursor: 'pointer',
                            textAlign: 'left'
                          }}
                        >
                          <Edit2 size={14} /> Edit Profile
                        </button>
                        {person.type === 'cast' && (
                          <button
                            type="button"
                            onClick={() => { onLinkCharacter(person); setActiveMenuId(null); }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              padding: '8px 12px',
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--color-cyan)',
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                              textAlign: 'left'
                            }}
                          >
                            <LinkIcon size={14} /> Link Character
                          </button>
                        )}
                        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
                        <button
                          type="button"
                          onClick={() => { onDeletePerson(person); setActiveMenuId(null); }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '8px 12px',
                            background: 'transparent',
                            border: 'none',
                            color: '#EF4444',
                            fontSize: '0.82rem',
                            cursor: 'pointer',
                            textAlign: 'left'
                          }}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

