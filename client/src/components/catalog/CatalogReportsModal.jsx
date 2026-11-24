import React, { useState, useEffect } from 'react';
import { X, FileText, Download, Printer, Layers, Filter, CheckSquare } from 'lucide-react';
import { api } from '../../services/api';

const REPORT_TYPES = [
  { id: 'complete', title: 'Complete Catalog Report', desc: 'Full inventory of all assets across all departments and categories.' },
  { id: 'props', title: 'Props Breakdown Report', desc: 'Dedicated report of all handheld and set props with scenes and status.' },
  { id: 'wardrobe', title: 'Wardrobe & Costume Report', desc: 'All character costumes, fittings, stunt doubles, and quantities.' },
  { id: 'locations', title: 'Locations & Set Report', desc: 'All interior and exterior locations, permits, and assigned scenes.' },
  { id: 'equipment', title: 'Camera & Grip Equipment List', desc: 'Camera, sound, lighting packages, rental houses, and shoot days.' },
  { id: 'scenes', title: 'Scene-wise Asset Breakdown', desc: 'Production assets mapped scene-by-scene for script supervisor and ADs.' },
  { id: 'shootdays', title: 'Shoot-Day Requirements Report', desc: 'Day-by-day asset requirements aligned with shooting schedule.' },
  { id: 'budget', title: 'Catalog Budget & Variance Report', desc: 'Estimated vs actual costs, rental vs purchase, and department variance.' }
];

export const CatalogReportsModal = ({ isOpen, onClose, projectId, projectTitle = 'Project' }) => {
  const [selectedReport, setSelectedReport] = useState('complete');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && projectId) {
      loadReportData();
    }
  }, [isOpen, projectId]);

  const loadReportData = async () => {
    setLoading(true);
    try {
      const data = await api.get(`/projects/${projectId}/catalog/reports`);
      setReportData(data);
    } catch (err) {
      console.warn('Load report error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const exportCurrentReportCSV = () => {
    if (!reportData?.items) return;

    let itemsToExport = reportData.items;
    let filename = `${projectTitle}_Catalog_${selectedReport}.csv`;

    if (selectedReport === 'props') itemsToExport = itemsToExport.filter((i) => i.category === 'Props');
    if (selectedReport === 'wardrobe') itemsToExport = itemsToExport.filter((i) => i.category === 'Wardrobe');
    if (selectedReport === 'locations') itemsToExport = itemsToExport.filter((i) => i.category === 'Locations');
    if (selectedReport === 'equipment') itemsToExport = itemsToExport.filter((i) => i.category === 'Equipment');

    const headers = ['Item Name', 'Category', 'Status', 'Priority', 'Associated Scenes', 'Shoot Days', 'Estimated Cost', 'Actual Cost', 'Department', 'Vendor', 'Notes'];
    const rows = itemsToExport.map((i) => [
      `"${i.name || ''}"`,
      `"${i.category || ''}"`,
      `"${i.status || ''}"`,
      `"${i.priority || ''}"`,
      `"${(i.associatedScenes || []).join('; ')}"`,
      `"${(i.shootDays || []).join('; ')}"`,
      i.estimatedCost || 0,
      i.actualCost || 0,
      `"${i.responsibleDepartment || ''}"`,
      `"${i.vendor || ''}"`,
      `"${(i.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);
  };

  return (
    <div className="catalog-modal-overlay" onClick={onClose}>
      <div className="catalog-modal-content" style={{ width: 840 }} onClick={(e) => e.stopPropagation()}>
        <div className="catalog-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={20} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Production Catalog Reports & Exports
            </h3>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div className="catalog-modal-body" style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20, padding: 20 }}>
          {/* Report Type Selector */}
          <div style={{ borderRight: '1px solid var(--border-subtle, rgba(255,255,255,0.08))', paddingRight: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>
              Select Report Type
            </span>
            {REPORT_TYPES.map((rep) => {
              const isSelected = selectedReport === rep.id;
              return (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => setSelectedReport(rep.id)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    textAlign: 'left',
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: isSelected ? 'rgba(0, 229, 255, 0.12)' : 'transparent',
                    border: isSelected ? '1px solid rgba(0, 229, 255, 0.3)' : '1px solid transparent',
                    color: isSelected ? 'var(--color-cyan, #00E5FF)' : 'var(--text-main)',
                    cursor: 'pointer',
                    transition: 'all 140ms ease'
                  }}
                >
                  <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{rep.title}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>{rep.desc}</span>
                </button>
              );
            })}
          </div>

          {/* Report Content Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  {REPORT_TYPES.find((r) => r.id === selectedReport)?.title}
                </h4>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Project: {projectTitle} • Generated: {new Date().toLocaleDateString()}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={handlePrint} className="catalog-btn secondary" style={{ height: 32, fontSize: '0.78rem' }}>
                  <Printer size={13} /> Print
                </button>
                <button type="button" onClick={exportCurrentReportCSV} className="catalog-btn primary" style={{ height: 32, fontSize: '0.78rem' }}>
                  <Download size={13} /> Export CSV
                </button>
              </div>
            </div>

            {loading ? (
              <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Generating report...</div>
            ) : reportData ? (
              <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 14, overflowY: 'auto', maxHeight: 340 }}>
                {/* Financial Summary */}
                {selectedReport === 'budget' && (
                  <div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
                      <div style={{ background: 'rgba(255,255,255,0.03)', padding: 10, borderRadius: 8 }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Total Estimated</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-cyan)' }}>
                          {formatCurrency(reportData.financials?.totalEstimated)}
                        </div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.03)', padding: 10, borderRadius: 8 }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Total Actual</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#4ADE80' }}>
                          {formatCurrency(reportData.financials?.totalActual)}
                        </div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.03)', padding: 10, borderRadius: 8 }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Variance</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FBBF24' }}>
                          {formatCurrency(reportData.financials?.variance)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Items list preview */}
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-subtle, rgba(255,255,255,0.1))', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '8px 6px' }}>Item Name</th>
                      <th style={{ padding: '8px 6px' }}>Category</th>
                      <th style={{ padding: '8px 6px' }}>Status</th>
                      <th style={{ padding: '8px 6px' }}>Scenes</th>
                      <th style={{ padding: '8px 6px' }}>Est. Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(reportData.items || []).slice(0, 15).map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '8px 6px', fontWeight: 500, color: 'var(--text-main)' }}>{item.name}</td>
                        <td style={{ padding: '8px 6px', color: 'var(--text-muted)' }}>{item.category}</td>
                        <td style={{ padding: '8px 6px' }}>{item.status}</td>
                        <td style={{ padding: '8px 6px', color: 'var(--text-muted)' }}>{(item.associatedScenes || []).join(', ') || '—'}</td>
                        <td style={{ padding: '8px 6px', color: 'var(--color-cyan)' }}>{formatCurrency(item.estimatedCost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </div>

        <div className="catalog-modal-footer">
          <button type="button" onClick={onClose} className="catalog-btn secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

