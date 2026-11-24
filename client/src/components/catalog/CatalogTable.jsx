import React, { useState } from 'react';
import {
  MoreVertical,
  Edit2,
  Trash2,
  Eye,
  Copy,
  ChevronDown,
  ChevronUp,
  Tag,
  Calendar,
  Layers,
  DollarSign,
  AlertCircle
} from 'lucide-react';

export const CatalogTable = ({
  items = [],
  loading = false,
  selectedIds = [],
  onToggleSelect,
  onSelectAll,
  onItemClick,
  onEditItem,
  onDeleteItem,
  onDuplicateItem,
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
      case 'required':
        return 'required';
      case 'available':
        return 'available';
      case 'confirmed':
        return 'confirmed';
      case 'in use':
        return 'inuse';
      case 'purchased':
        return 'purchased';
      case 'rented':
        return 'rented';
      case 'returned':
        return 'returned';
      default:
        return 'cancelled';
    }
  };

  const allSelected = items.length > 0 && selectedIds.length === items.length;

  if (loading) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ display: 'inline-block', width: 32, height: 32, border: '3px solid rgba(0,229,255,0.2)', borderTopColor: 'var(--color-cyan)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ marginTop: 14, fontSize: '0.88rem' }}>Loading production inventory...</p>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="catalog-empty-state">
        <div className="catalog-empty-icon">
          <Layers size={28} />
        </div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: 6 }}>
          No production assets found
        </h3>
        <p style={{ maxWidth: 420, fontSize: '0.85rem', lineHeight: 1.5 }}>
          No production assets match the selected filter criteria. Add your first item or tag assets from Script Breakdown.
        </p>
      </div>
    );
  }

  // Grid / Card View
  if (viewMode === 'grid') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        {items.map((item) => {
          const isSelected = selectedIds.includes(item._id);
          return (
            <div
              key={item._id}
              onClick={() => onItemClick(item)}
              style={{
                background: isSelected ? 'rgba(0, 229, 255, 0.08)' : 'var(--clay-bg-surface, rgba(11,21,40,0.7))',
                border: isSelected ? '1px solid var(--color-cyan)' : '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
                borderRadius: 'var(--clay-radius-md, 14px)',
                padding: '16px',
                cursor: 'pointer',
                transition: 'all 160ms ease',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                position: 'relative'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.4)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => onToggleSelect(item._id)}
                    style={{ cursor: 'pointer', width: 16, height: 16 }}
                  />
                  <div>
                    <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      {item.name}
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {item.category} • {item.itemCode || 'No Code'}
                    </span>
                  </div>
                </div>
                <span className={`status-pill ${getStatusClass(item.status)}`}>
                  {item.status}
                </span>
              </div>

              {item.description && (
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {item.description}
                </p>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {(item.associatedScenes || []).slice(0, 3).map((sc, i) => (
                  <span key={i} className="catalog-tag">{sc}</span>
                ))}
                {(item.associatedScenes || []).length > 3 && (
                  <span className="catalog-tag">+{item.associatedScenes.length - 3}</span>
                )}
                {(item.shootDays || []).slice(0, 2).map((sd, i) => (
                  <span key={i} className="catalog-tag" style={{ color: 'var(--color-cyan)' }}>{sd}</span>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px', marginTop: 'auto' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-cyan)' }}>
                  {formatCurrency(item.estimatedCost)}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {item.responsibleDepartment}
                </span>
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
            <th className="sortable" onClick={() => onSort('name')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>Item Name</span>
                {sortField === 'name' && (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </div>
            </th>
            <th>Category</th>
            <th style={{ maxWidth: 220 }}>Description</th>
            <th>Associated Scenes</th>
            <th>Shoot Days</th>
            <th className="sortable" onClick={() => onSort('status')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>Status</span>
                {sortField === 'status' && (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </div>
            </th>
            <th className="sortable" onClick={() => onSort('estimatedCost')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>Estimated Cost</span>
                {sortField === 'estimatedCost' && (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </div>
            </th>
            <th>Department</th>
            <th style={{ width: 70, textAlign: 'center' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isSelected = selectedIds.includes(item._id);

            return (
              <tr
                key={item._id}
                className={isSelected ? 'selected' : ''}
                onClick={() => onItemClick(item)}
              >
                <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelect(item._id)}
                    style={{ cursor: 'pointer', width: 16, height: 16 }}
                  />
                </td>
                <td>
                  <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{item.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.itemCode || '—'}</div>
                </td>
                <td>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{item.category}</span>
                </td>
                <td style={{ maxWidth: 220 }}>
                  <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {item.description || '—'}
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                    {(item.associatedScenes || []).length > 0
                      ? item.associatedScenes.slice(0, 3).map((sc, i) => (
                          <span key={i} className="catalog-tag">{sc}</span>
                        ))
                      : <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>None</span>}
                    {(item.associatedScenes || []).length > 3 && (
                      <span className="catalog-tag">+{item.associatedScenes.length - 3}</span>
                    )}
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                    {(item.shootDays || []).length > 0
                      ? item.shootDays.map((sd, i) => (
                          <span key={i} className="catalog-tag" style={{ color: 'var(--color-cyan)' }}>{sd}</span>
                        ))
                      : <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>—</span>}
                  </div>
                </td>
                <td>
                  <span className={`status-pill ${getStatusClass(item.status)}`}>
                    {item.status}
                  </span>
                </td>
                <td style={{ fontWeight: 600, color: 'var(--color-cyan)' }}>
                  {formatCurrency(item.estimatedCost)}
                </td>
                <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {item.responsibleDepartment || '—'}
                </td>
                <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <button
                      type="button"
                      onClick={() => setActiveMenuId(activeMenuId === item._id ? null : item._id)}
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

                    {activeMenuId === item._id && (
                      <div
                        style={{
                          position: 'absolute',
                          right: 0,
                          top: '100%',
                          width: 140,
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
                          onClick={() => { onItemClick(item); setActiveMenuId(null); }}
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
                          onClick={() => { onEditItem(item); setActiveMenuId(null); }}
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
                          <Edit2 size={14} /> Edit Item
                        </button>
                        <button
                          type="button"
                          onClick={() => { onDuplicateItem(item); setActiveMenuId(null); }}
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
                          <Copy size={14} /> Duplicate
                        </button>
                        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
                        <button
                          type="button"
                          onClick={() => { onDeleteItem(item); setActiveMenuId(null); }}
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

