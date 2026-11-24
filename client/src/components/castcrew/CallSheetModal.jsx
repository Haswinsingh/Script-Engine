import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  Download,
  Calendar,
  Clock,
  MapPin,
  Users,
  Film,
  Package,
  AlertCircle,
  FileText,
  Phone
} from 'lucide-react';
import api from '../../services/api';

export const CallSheetModal = ({
  isOpen,
  onClose,
  projectId,
  projectTitle = 'Production'
}) => {
  const [shootDay, setShootDay] = useState(1);
  const [callDate, setCallDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [generalCall, setGeneralCall] = useState('07:00 AM');
  const [breakfastCall, setBreakfastCall] = useState('06:30 AM');
  const [shootingCall, setShootingCall] = useState('08:00 AM');
  const [locationName, setLocationName] = useState('Main Studio Stage A / Exterior Set');
  const [weatherNotes, setWeatherNotes] = useState('Sunny, 24°C. Sun protection required for outdoor shots.');
  const [nearestHospital, setNearestHospital] = useState('Metro City Hospital, Emergency Ward: (555) 019-2831');

  const [loading, setLoading] = useState(false);
  const [callSheetData, setCallSheetData] = useState(null);
  const [error, setError] = useState('');

  const fetchCallSheet = async (day) => {
    if (!projectId) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/projects/${projectId}/people/callsheet?shootDay=${day}`);
      const data = res?.callSheet || res?.data?.callSheet || res;
      if (data) {
        setCallSheetData(data);
      }
    } catch (err) {
      console.warn('Failed to load dynamic callsheet, generating client preview:', err);
      // Fallback preview
      setCallSheetData({
        shootDay: day,
        cast: [],
        crew: [],
        crewByDepartment: {},
        catalogAssets: []
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && projectId) {
      fetchCallSheet(shootDay);
    }
  }, [isOpen, shootDay, projectId]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!callSheetData) return;

    let csv = `SCRIPT ENGINE OFFICIAL CALL SHEET\n`;
    csv += `Project,"${projectTitle}"\n`;
    csv += `Shoot Day,${shootDay}\n`;
    csv += `Date,${callDate}\n`;
    csv += `General Call,${generalCall}\n`;
    csv += `Location,"${locationName}"\n\n`;

    csv += `--- CAST CALL ---\n`;
    csv += `Actor Name,Character,Pickup Time,H/MU Call,Set Call,Scenes\n`;
    (callSheetData.cast || []).forEach((c) => {
      csv += `"${c.name}","${c.characterName || 'N/A'}","06:15 AM","06:45 AM","${shootingCall}","${(c.assignedScenes || []).join('; ')}"\n`;
    });

    csv += `\n--- CREW SCHEDULE ---\n`;
    csv += `Department,Role,Name,Call Time,Phone\n`;
    Object.entries(callSheetData.crewByDepartment || {}).forEach(([dept, members]) => {
      members.forEach((m) => {
        csv += `"${dept}","${m.jobTitle || dept}","${m.name}","${generalCall}","${m.phone || 'N/A'}"\n`;
      });
    });

    csv += `\n--- REQUIRED ASSETS & PROPS ---\n`;
    csv += `Asset Name,Category,Status,Quantity\n`;
    (callSheetData.catalogAssets || []).forEach((a) => {
      csv += `"${a.name}","${a.category}","${a.status}",${a.quantity || 1}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CallSheet_Day_${shootDay}_${projectTitle.replace(/\s+/g, '_')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="catalog-modal-overlay" onClick={onClose}>
      <div
        className="catalog-modal-content callsheet-modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ width: 920, maxWidth: '96vw', height: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        {/* Modal Header */}
        <div className="catalog-modal-header" style={{ padding: '16px 24px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: 'rgba(0, 229, 255, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-cyan, #00E5FF)'
              }}
            >
              <FileText size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: 700 }}>
                Daily Call Sheet Generator
              </h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {projectTitle} • Automated Talent, Crew & Asset Dispatch
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="catalog-btn secondary"
              onClick={handleExportCSV}
              style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Download size={15} /> Export CSV
            </button>
            <button
              type="button"
              className="catalog-btn primary"
              onClick={handlePrint}
              style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Printer size={15} /> Print Call Sheet
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginLeft: 8 }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Shoot Day Selector & Meta Parameters */}
        <div style={{
          padding: '12px 24px',
          background: 'rgba(0,0,0,0.25)',
          borderBottom: '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
          display: 'grid',
          gridTemplateColumns: 'auto 150px 130px 130px 1fr',
          gap: 12,
          alignItems: 'center',
          flexShrink: 0
        }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>
              Shoot Day
            </label>
            <select
              value={shootDay}
              onChange={(e) => setShootDay(Number(e.target.value))}
              className="catalog-select"
              style={{ height: 32, fontSize: '0.82rem', width: 110 }}
            >
              {Array.from({ length: 45 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>Day {d}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>
              Date
            </label>
            <input
              type="date"
              value={callDate}
              onChange={(e) => setCallDate(e.target.value)}
              className="catalog-input"
              style={{ height: 32, fontSize: '0.82rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>
              General Crew Call
            </label>
            <input
              type="text"
              value={generalCall}
              onChange={(e) => setGeneralCall(e.target.value)}
              className="catalog-input"
              style={{ height: 32, fontSize: '0.82rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>
              Shooting Call
            </label>
            <input
              type="text"
              value={shootingCall}
              onChange={(e) => setShootingCall(e.target.value)}
              className="catalog-input"
              style={{ height: 32, fontSize: '0.82rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>
              Primary Shooting Location
            </label>
            <input
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              className="catalog-input"
              style={{ height: 32, fontSize: '0.82rem' }}
            />
          </div>
        </div>

        {/* Printable & Scrollable Call Sheet Document Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <div style={{ display: 'inline-block', width: 28, height: 28, border: '3px solid rgba(0,229,255,0.2)', borderTopColor: 'var(--color-cyan)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              <p style={{ marginTop: 12, fontSize: '0.85rem' }}>Aggregating Day {shootDay} Schedule & Assets...</p>
            </div>
          ) : (
            <div id="printable-call-sheet" style={{ background: 'var(--clay-bg-surface, #0E1A30)', border: '1px solid var(--border-subtle, rgba(255,255,255,0.1))', borderRadius: 12, padding: 24 }}>
              {/* Call Sheet Top Banner */}
              <div style={{ borderBottom: '2px solid var(--color-cyan, #00E5FF)', paddingBottom: 16, marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800, letterSpacing: '0.04em', color: 'var(--text-main)' }}>
                      CALL SHEET — DAY {shootDay}
                    </h1>
                    <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--color-cyan, #00E5FF)', marginTop: 4 }}>
                      {projectTitle}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                      {new Date(callDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      Crew Call: <strong style={{ color: 'var(--text-main)' }}>{generalCall}</strong> | Breakfast: <strong style={{ color: 'var(--text-main)' }}>{breakfastCall}</strong>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginTop: 14, background: 'rgba(0,0,0,0.2)', padding: '10px 14px', borderRadius: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem' }}>
                    <MapPin size={16} style={{ color: 'var(--color-cyan, #00E5FF)', flexShrink: 0 }} />
                    <span><strong>Location:</strong> {locationName}</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <strong>Weather:</strong> {weatherNotes}
                  </div>
                </div>
              </div>

              {/* 1. CAST CALL SECTION */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Users size={18} style={{ color: '#C084FC' }} />
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#C084FC' }}>
                    Cast Call Schedule ({callSheetData?.cast?.length || 0})
                  </h3>
                </div>

                <table className="catalog-table" style={{ width: '100%', fontSize: '0.82rem' }}>
                  <thead>
                    <tr>
                      <th style={{ width: 180 }}>Cast Member</th>
                      <th style={{ width: 140 }}>Character Role</th>
                      <th style={{ width: 90 }}>Pickup</th>
                      <th style={{ width: 90 }}>H/MU Call</th>
                      <th style={{ width: 90 }}>Set Call</th>
                      <th>Scenes / Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {callSheetData?.cast && callSheetData.cast.length > 0 ? (
                      callSheetData.cast.map((actor, idx) => (
                        <tr key={actor._id || idx}>
                          <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                            {actor.name}
                          </td>
                          <td style={{ color: '#C084FC', fontWeight: 600 }}>
                            {actor.characterName || 'Performer'}
                          </td>
                          <td style={{ color: 'var(--text-muted)' }}>06:15 AM</td>
                          <td style={{ color: 'var(--text-muted)' }}>06:45 AM</td>
                          <td style={{ fontWeight: 700, color: 'var(--color-cyan, #00E5FF)' }}>{shootingCall}</td>
                          <td style={{ color: 'var(--text-muted)' }}>
                            {actor.assignedScenes && actor.assignedScenes.length > 0
                              ? actor.assignedScenes.join(', ')
                              : `Scene ${idx + 1}`}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)' }}>
                          No specific cast assigned to Day {shootDay}. All actors available on standby.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* 2. CREW CALL BY DEPARTMENT */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Film size={18} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-cyan, #00E5FF)' }}>
                    Crew Department Calls
                  </h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                  {callSheetData?.crewByDepartment && Object.keys(callSheetData.crewByDepartment).length > 0 ? (
                    Object.entries(callSheetData.crewByDepartment).map(([dept, members]) => (
                      <div
                        key={dept}
                        style={{
                          padding: '12px 14px',
                          background: 'rgba(255, 255, 255, 0.03)',
                          borderRadius: 8,
                          border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.06))'
                        }}
                      >
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-cyan, #00E5FF)', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 4, marginBottom: 8 }}>
                          {dept} ({members.length})
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.78rem' }}>
                          {members.map((m, mIdx) => (
                            <div key={m._id || mIdx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div>
                                <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{m.name}</span>
                                <span style={{ color: 'var(--text-muted)', marginLeft: 6 }}>({m.jobTitle || dept})</span>
                              </div>
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>{generalCall}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ gridColumn: '1 / -1', padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      Standard crew call applies: {generalCall} for all production departments.
                    </div>
                  )}
                </div>
              </div>

              {/* 3. PRODUCTION ASSETS & PROPS REQUIRED FOR THE DAY */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Package size={18} style={{ color: '#FBBF24' }} />
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#FBBF24' }}>
                    Required Production Assets & Props ({callSheetData?.catalogAssets?.length || 0})
                  </h3>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {callSheetData?.catalogAssets && callSheetData.catalogAssets.length > 0 ? (
                    callSheetData.catalogAssets.map((asset) => (
                      <div
                        key={asset._id}
                        style={{
                          padding: '6px 12px',
                          background: 'rgba(245, 158, 11, 0.08)',
                          border: '1px solid rgba(245, 158, 11, 0.25)',
                          borderRadius: 8,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: '0.8rem'
                        }}
                      >
                        <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{asset.name}</span>
                        <span style={{ fontSize: '0.72rem', color: '#FBBF24' }}>[{asset.category}]</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Qty: {asset.quantity || 1}</span>
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '8px 0' }}>
                      No specific props or equipment tagged for Day {shootDay}. General equipment kit active.
                    </div>
                  )}
                </div>
              </div>

              {/* Emergency Info Footer */}
              <div style={{
                marginTop: 20,
                padding: '12px 16px',
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontSize: '0.82rem'
              }}>
                <Phone size={18} style={{ color: '#EF4444', flexShrink: 0 }} />
                <div>
                  <strong style={{ color: '#EF4444' }}>EMERGENCY CONTACT & NEAREST HOSPITAL:</strong>{' '}
                  <span style={{ color: 'var(--text-main)' }}>{nearestHospital}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
