import React, { useState, useEffect } from 'react';
import {
  X,
  FileText,
  Download,
  Printer,
  Users,
  Film,
  Building,
  DollarSign,
  Link as LinkIcon,
  CheckCircle2
} from 'lucide-react';
import { api } from '../../services/api';

const REPORT_TYPES = [
  { id: 'cast_list', title: 'Complete Cast Directory', desc: 'Full list of actors, characters played, category, contact, and agency.' },
  { id: 'crew_list', title: 'Complete Crew Directory', desc: 'Department-wise crew personnel, job titles, contacts, and rates.' },
  { id: 'character_matrix', title: 'Character-to-Actor Cast Matrix', desc: 'Screenplay characters mapped to cast members with "Played By" relationship.' },
  { id: 'department_breakdown', title: 'Department Headcount & Allocation', desc: 'Summary of crew count and allocation across all film departments.' },
  { id: 'actor_scenes', title: 'Scene-by-Scene Actor Breakdown', desc: 'Scenes mapped to required actors and characters for call sheet planning.' },
  { id: 'vendors', title: 'Vendors & Equipment Suppliers', desc: 'Rental houses, caterers, transport companies, quotations, and payment status.' },
  { id: 'budget_payroll', title: 'Talent & Crew Remuneration Summary', desc: 'Comprehensive payroll estimate, daily rates, and total contractual liabilities.' }
];

export const CastCrewReportsModal = ({
  isOpen,
  onClose,
  projectId,
  projectTitle = 'Project',
  people = [],
  characters = []
}) => {
  const [selectedReport, setSelectedReport] = useState('cast_list');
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
      const res = await api.get(`/projects/${projectId}/people/reports`);
      const data = res?.reports || res?.data?.reports || res;
      setReportData(data);
    } catch (err) {
      console.warn('Load people reports API error, fallback to props:', err.message);
      // Fallback from passed people array
      setReportData({
        people: people || [],
        characters: characters || []
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentPeople = reportData?.people || people || [];
  const currentChars = reportData?.characters || characters || [];

  const castMembers = currentPeople.filter((p) => p.type === 'cast');
  const crewMembers = currentPeople.filter((p) => p.type === 'crew');
  const vendorMembers = currentPeople.filter((p) => p.type === 'vendor');

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const exportCurrentReportCSV = () => {
    let headers = [];
    let rows = [];
    let filename = `${projectTitle}_${selectedReport}.csv`;

    if (selectedReport === 'cast_list') {
      headers = ['Actor Name', 'Character Name', 'Acting Category', 'Status', 'Phone', 'Email', 'Agency', 'Agent Phone', 'Shoot Days Count', 'Daily Rate', 'Contract Value'];
      rows = castMembers.map((p) => [
        `"${p.name || ''}"`,
        `"${p.characterName || ''}"`,
        `"${p.actingCategory || ''}"`,
        `"${p.status || ''}"`,
        `"${p.phone || ''}"`,
        `"${p.email || ''}"`,
        `"${p.agency || ''}"`,
        `"${p.agentPhone || ''}"`,
        p.shootDays?.length || 0,
        p.dailyRate || 0,
        p.contractAmount || (p.dailyRate * (p.shootDays?.length || 1)) || 0
      ]);
    } else if (selectedReport === 'crew_list') {
      headers = ['Department', 'Job Title', 'Name', 'Experience', 'Status', 'Phone', 'Email', 'Daily Rate', 'Scheduled Days', 'Total Cost'];
      rows = crewMembers.map((p) => [
        `"${p.department || ''}"`,
        `"${p.jobTitle || ''}"`,
        `"${p.name || ''}"`,
        `"${p.experience || ''}"`,
        `"${p.status || ''}"`,
        `"${p.phone || ''}"`,
        `"${p.email || ''}"`,
        p.dailyRate || 0,
        p.shootDays?.length || 0,
        p.totalCost || (p.dailyRate * (p.shootDays?.length || 1)) || 0
      ]);
    } else if (selectedReport === 'character_matrix') {
      headers = ['Character Name', 'Played By (Actor)', 'Character Type', 'Scenes Count', 'Dialogues Count'];
      rows = currentChars.map((c) => {
        const actor = castMembers.find((a) => a.characterName?.toLowerCase() === c.name?.toLowerCase());
        return [
          `"${c.name || ''}"`,
          `"${actor ? actor.name : 'UNCAST'}"`,
          `"${c.role || 'Character'}"`,
          c.scenes?.length || 0,
          c.dialogueCount || 0
        ];
      });
    } else if (selectedReport === 'vendors') {
      headers = ['Company Name', 'Category', 'Contact Person', 'Phone', 'Email', 'Quotation', 'Agreed Amount', 'Payment Status', 'Payment Terms'];
      rows = vendorMembers.map((p) => [
        `"${p.companyName || p.name || ''}"`,
        `"${p.businessCategory || ''}"`,
        `"${p.contactPerson || p.name || ''}"`,
        `"${p.phone || ''}"`,
        `"${p.email || ''}"`,
        p.quotationAmount || 0,
        p.agreedAmount || 0,
        `"${p.paymentStatus || 'Pending'}"`,
        `"${p.paymentTerms || 'Net 30'}"`
      ]);
    } else {
      // General Payroll Summary
      headers = ['Type', 'Name / Company', 'Role / Department', 'Daily Rate', 'Contract / Agreed Total', 'Payment Status'];
      rows = currentPeople.map((p) => [
        `"${p.type?.toUpperCase() || ''}"`,
        `"${p.name || p.companyName || ''}"`,
        `"${p.jobTitle || p.characterName || p.businessCategory || ''}"`,
        p.dailyRate || 0,
        p.contractAmount || p.totalCost || p.agreedAmount || 0,
        `"${p.paymentStatus || p.status || 'Active'}"`
      ]);
    }

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="catalog-modal-overlay" onClick={onClose}>
      <div className="catalog-modal-content" style={{ width: 880, maxWidth: '95vw', height: '88vh', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
        <div className="catalog-modal-header" style={{ flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={20} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Cast & Crew Production Reports
            </h3>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div className="catalog-modal-body" style={{ display: 'grid', gridTemplateColumns: '270px 1fr', gap: 20, padding: 20, flex: 1, overflow: 'hidden' }}>
          {/* Left Report Menu */}
          <div style={{ borderRight: '1px solid var(--border-subtle, rgba(255,255,255,0.08))', paddingRight: 16, overflowY: 'auto' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12 }}>
              Available Reports
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {REPORT_TYPES.map((rep) => {
                const isActive = selectedReport === rep.id;
                return (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => setSelectedReport(rep.id)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: isActive ? 'rgba(0, 229, 255, 0.12)' : 'transparent',
                      border: isActive ? '1px solid rgba(0, 229, 255, 0.3)' : '1px solid transparent',
                      color: isActive ? 'var(--color-cyan, #00E5FF)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      transition: 'all 120ms ease'
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '0.84rem', color: isActive ? 'var(--color-cyan, #00E5FF)' : 'var(--text-main)' }}>
                      {rep.title}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2, lineHeight: 1.3 }}>
                      {rep.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Report Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-main)', fontWeight: 700 }}>
                  {REPORT_TYPES.find((r) => r.id === selectedReport)?.title}
                </h4>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {projectTitle} • Generated: {new Date().toLocaleDateString()}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="catalog-btn secondary"
                  onClick={handlePrint}
                  style={{ fontSize: '0.78rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Printer size={14} /> Print
                </button>
                <button
                  type="button"
                  className="catalog-btn primary"
                  onClick={exportCurrentReportCSV}
                  style={{ fontSize: '0.78rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Download size={14} /> Export CSV
                </button>
              </div>
            </div>

            {/* Scrollable Report Content */}
            <div style={{ flex: 1, overflowY: 'auto', background: 'rgba(0,0,0,0.15)', borderRadius: 10, border: '1px solid var(--border-subtle, rgba(255,255,255,0.08))', padding: 16 }}>
              {selectedReport === 'cast_list' && (
                <table className="catalog-table" style={{ width: '100%', fontSize: '0.82rem' }}>
                  <thead>
                    <tr>
                      <th>Actor Name</th>
                      <th>Role ("Played By")</th>
                      <th>Category</th>
                      <th>Contact</th>
                      <th>Agency</th>
                      <th>Days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {castMembers.map((p) => (
                      <tr key={p._id}>
                        <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{p.name}</td>
                        <td style={{ color: '#C084FC', fontWeight: 600 }}>{p.characterName || '—'}</td>
                        <td>{p.actingCategory || 'Performer'}</td>
                        <td>{p.phone || p.email || '—'}</td>
                        <td>{p.agency || 'Direct'}</td>
                        <td>{p.shootDays?.length || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedReport === 'crew_list' && (
                <table className="catalog-table" style={{ width: '100%', fontSize: '0.82rem' }}>
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Job Title</th>
                      <th>Name</th>
                      <th>Contact</th>
                      <th>Daily Rate</th>
                      <th>Days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {crewMembers.map((p) => (
                      <tr key={p._id}>
                        <td style={{ fontWeight: 600, color: 'var(--color-cyan, #00E5FF)' }}>{p.department}</td>
                        <td style={{ color: 'var(--text-main)' }}>{p.jobTitle || '—'}</td>
                        <td style={{ fontWeight: 600 }}>{p.name}</td>
                        <td>{p.phone || p.email || '—'}</td>
                        <td>{formatCurrency(p.dailyRate)}</td>
                        <td>{p.shootDays?.length || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedReport === 'character_matrix' && (
                <table className="catalog-table" style={{ width: '100%', fontSize: '0.82rem' }}>
                  <thead>
                    <tr>
                      <th>Screenplay Character</th>
                      <th>Hierarchy</th>
                      <th>Played By (Actor)</th>
                      <th>Status</th>
                      <th>Scenes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentChars.length > 0 ? (
                      currentChars.map((c) => {
                        const actor = castMembers.find((a) => a.characterName?.toLowerCase() === c.name?.toLowerCase());
                        return (
                          <tr key={c._id || c.id || c.name}>
                            <td style={{ fontWeight: 700, color: 'var(--text-main)' }}>{c.name}</td>
                            <td>{c.role || 'Character'}</td>
                            <td style={{ color: actor ? '#C084FC' : '#EF4444', fontWeight: 600 }}>
                              {actor ? actor.name : 'UNCAST'}
                            </td>
                            <td>
                              <span className={`status-pill ${actor ? 'available' : 'cancelled'}`}>
                                {actor ? 'Cast Confirmed' : 'Needs Casting'}
                              </span>
                            </td>
                            <td>{c.scenes?.length || 0} Scenes</td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>
                          No characters found in project screenplay. Cast members are linked directly.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {selectedReport === 'department_breakdown' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                  {Object.entries(
                    crewMembers.reduce((acc, c) => {
                      const dept = c.department || 'General Crew';
                      acc[dept] = (acc[dept] || 0) + 1;
                      return acc;
                    }, {})
                  ).map(([dept, count]) => (
                    <div
                      key={dept}
                      style={{
                        padding: '14px 16px',
                        background: 'rgba(255,255,255,0.03)',
                        borderRadius: 10,
                        border: '1px solid var(--border-subtle, rgba(255,255,255,0.08))'
                      }}
                    >
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        {dept}
                      </div>
                      <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-cyan, #00E5FF)', marginTop: 4 }}>
                        {count} {count === 1 ? 'Person' : 'People'}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedReport === 'vendors' && (
                <table className="catalog-table" style={{ width: '100%', fontSize: '0.82rem' }}>
                  <thead>
                    <tr>
                      <th>Vendor / Supplier</th>
                      <th>Category</th>
                      <th>Contact Person</th>
                      <th>Agreed Amount</th>
                      <th>Payment Status</th>
                      <th>Payment Terms</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendorMembers.map((p) => (
                      <tr key={p._id}>
                        <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{p.companyName || p.name}</td>
                        <td style={{ color: '#FBBF24' }}>{p.businessCategory || 'Vendor'}</td>
                        <td>{p.contactPerson || p.name}</td>
                        <td style={{ fontWeight: 600 }}>{formatCurrency(p.agreedAmount)}</td>
                        <td>
                          <span className={`status-pill ${p.paymentStatus === 'Paid' ? 'available' : 'rented'}`}>
                            {p.paymentStatus || 'Pending'}
                          </span>
                        </td>
                        <td>{p.paymentTerms || 'Net 30'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedReport === 'budget_payroll' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
                    <div style={{ padding: '12px 14px', background: 'rgba(168, 85, 247, 0.1)', borderRadius: 10, border: '1px solid rgba(168, 85, 247, 0.25)' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cast Talent Commitment</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#C084FC', marginTop: 4 }}>
                        {formatCurrency(castMembers.reduce((sum, c) => sum + (c.contractAmount || (c.dailyRate * (c.shootDays?.length || 1))), 0))}
                      </div>
                    </div>
                    <div style={{ padding: '12px 14px', background: 'rgba(0, 229, 255, 0.1)', borderRadius: 10, border: '1px solid rgba(0, 229, 255, 0.25)' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Crew Payroll Estimate</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-cyan, #00E5FF)', marginTop: 4 }}>
                        {formatCurrency(crewMembers.reduce((sum, c) => sum + (c.totalCost || (c.dailyRate * (c.shootDays?.length || 1))), 0))}
                      </div>
                    </div>
                    <div style={{ padding: '12px 14px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: 10, border: '1px solid rgba(245, 158, 11, 0.25)' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Vendor Commitments</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FBBF24', marginTop: 4 }}>
                        {formatCurrency(vendorMembers.reduce((sum, c) => sum + (c.agreedAmount || c.quotationAmount || 0), 0))}
                      </div>
                    </div>
                  </div>

                  <table className="catalog-table" style={{ width: '100%', fontSize: '0.82rem' }}>
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Name</th>
                        <th>Department / Role</th>
                        <th>Daily Rate</th>
                        <th>Days</th>
                        <th>Total Liability</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentPeople.map((p) => (
                        <tr key={p._id}>
                          <td>
                            <span className={`type-pill ${p.type}`}>{p.type}</span>
                          </td>
                          <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{p.name || p.companyName}</td>
                          <td>{p.jobTitle || p.characterName || p.businessCategory || '—'}</td>
                          <td>{formatCurrency(p.dailyRate)}</td>
                          <td>{p.shootDays?.length || 0}</td>
                          <td style={{ fontWeight: 700, color: 'var(--color-cyan, #00E5FF)' }}>
                            {formatCurrency(p.contractAmount || p.totalCost || p.agreedAmount || (p.dailyRate * (p.shootDays?.length || 1)))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

