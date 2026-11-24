import React, { useState } from 'react';
import { X, Upload, FileText, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { api } from '../../services/api';

export const CastCrewImportModal = ({ isOpen, onClose, projectId, onImportSuccess }) => {
  const [csvText, setCsvText] = useState('');
  const [file, setFile] = useState(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);
  const [defaultType, setDefaultType] = useState('crew');

  if (!isOpen) return null;

  const parseCSVString = (text) => {
    try {
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        setError('CSV must contain at least a header row and one data row.');
        setParsedRows([]);
        return;
      }

      // Simple CSV header and comma parser
      const headers = lines[0].split(',').map((h) => h.replace(/^["']|["']$/g, '').trim().toLowerCase());
      const rows = [];

      for (let i = 1; i < lines.length; i++) {
        const rawLine = lines[i];
        // Split by comma ignoring commas inside quotes
        const values = rawLine.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || rawLine.split(',');
        const cleanValues = values.map((v) => v.replace(/^["']|["']$/g, '').trim());

        const rowObj = {};
        headers.forEach((h, idx) => {
          rowObj[h] = cleanValues[idx] || '';
        });

        const name = rowObj['name'] || rowObj['person name'] || rowObj['full name'] || cleanValues[0];
        const type = (rowObj['type'] || rowObj['category'] || defaultType).toLowerCase();
        const role = rowObj['role'] || rowObj['job title'] || rowObj['character'] || rowObj['character name'] || '';
        const department = rowObj['department'] || (type === 'cast' ? 'Talent' : 'Production');
        const phone = rowObj['phone'] || rowObj['mobile'] || rowObj['contact'] || '';
        const email = rowObj['email'] || '';
        const dailyRate = Number(rowObj['daily rate'] || rowObj['rate'] || 0);
        const shootDays = rowObj['shoot days'] || rowObj['days'] || '';

        if (name && name.trim()) {
          rows.push({
            name: name.trim(),
            type: ['cast', 'crew', 'vendor'].includes(type) ? type : defaultType,
            characterName: type === 'cast' ? role : '',
            jobTitle: type === 'crew' ? role : '',
            companyName: type === 'vendor' ? name.trim() : '',
            businessCategory: type === 'vendor' ? (rowObj['category'] || 'Supplier') : '',
            department,
            phone,
            email,
            dailyRate,
            shootDays: shootDays ? shootDays.split(';').map((s) => Number(s.trim())).filter(Boolean) : [],
            notes: rowObj['notes'] || ''
          });
        }
      }

      setParsedRows(rows);
      setError('');
    } catch (err) {
      setError(`Failed to parse CSV: ${err.message}`);
      setParsedRows([]);
    }
  };

  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      setCsvText(text);
      parseCSVString(text);
    };
    reader.readAsText(uploadedFile);
  };

  const handleTextChange = (e) => {
    setCsvText(e.target.value);
    parseCSVString(e.target.value);
  };

  const handleDownloadSample = () => {
    const sampleHeaders = 'Name,Type,Role,Department,Phone,Email,Daily Rate,Shoot Days,Notes\n';
    const sampleData =
      'Kabir Roy,cast,ARJUN (Lead),Talent,+91 98765 43210,kabir@agency.com,25000,1;2;3;4;5,Lead protagonist\n' +
      'Sunil Sharma,crew,Gaffer,Lighting,+91 91234 56789,sunil@lights.in,7500,1;2;3,Master lighting technician\n' +
      'Apex Cine Gear,vendor,Prime Lens Kit,Equipment Rentals,+91 99887 76655,rentals@apexcine.com,18000,1;2;3;4;5;6,Full camera & grip package\n';

    const blob = new Blob([sampleHeaders + sampleData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ScriptEngine_CastCrew_Template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = async () => {
    if (!parsedRows.length) {
      setError('No valid people records to import.');
      return;
    }

    setImporting(true);
    setError('');

    try {
      const res = await api.post(`/projects/${projectId}/people/import`, { people: parsedRows });
      if (onImportSuccess) onImportSuccess(res);
      onClose();
    } catch (err) {
      setError(err.message || 'Error occurred while importing directory.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="catalog-modal-overlay" onClick={onClose}>
      <div className="catalog-modal-content" style={{ width: 720 }} onClick={(e) => e.stopPropagation()}>
        <div className="catalog-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Upload size={20} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Import Cast, Crew & Vendors via CSV
            </h3>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div className="catalog-modal-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Bulk import actors, crew technicians, and production suppliers from spreadsheets.
            </span>
            <button
              type="button"
              className="catalog-btn secondary"
              onClick={handleDownloadSample}
              style={{ fontSize: '0.76rem', padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Download size={14} /> Download Sample Template
            </button>
          </div>

          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#EF4444', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Upload Dropzone */}
          <div style={{
            border: '2px dashed var(--border-subtle, rgba(255,255,255,0.15))',
            borderRadius: 12,
            padding: 24,
            textAlign: 'center',
            background: 'rgba(0,0,0,0.15)',
            marginBottom: 16
          }}>
            <input
              type="file"
              accept=".csv"
              id="castcrew-csv-upload"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
            <label htmlFor="castcrew-csv-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Upload size={28} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                {file ? file.name : 'Choose a .csv file or drag it here'}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                UTF-8 encoded Comma-Separated Values
              </span>
            </label>
          </div>

          {/* Raw CSV Text Input */}
          <div className="catalog-form-group">
            <label className="catalog-label">Or Paste CSV Data Directly</label>
            <textarea
              rows={4}
              value={csvText}
              onChange={handleTextChange}
              placeholder="Name,Type,Role,Department,Phone,Email,Daily Rate,Shoot Days,Notes"
              className="catalog-textarea"
              style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}
            />
          </div>

          {/* Preview Table */}
          {parsedRows.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-cyan, #00E5FF)' }}>
                  Parsed Records ({parsedRows.length} valid)
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Ready to add into project directory
                </span>
              </div>
              <div style={{ maxHeight: 150, overflowY: 'auto', border: '1px solid var(--border-subtle, rgba(255,255,255,0.08))', borderRadius: 8 }}>
                <table className="catalog-table" style={{ fontSize: '0.76rem', width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Role / Character</th>
                      <th>Department</th>
                      <th>Contact</th>
                      <th>Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedRows.slice(0, 15).map((row, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 600 }}>{row.name}</td>
                        <td>
                          <span className={`type-pill ${row.type}`} style={{ fontSize: '0.65rem', padding: '1px 5px' }}>
                            {row.type}
                          </span>
                        </td>
                        <td>{row.characterName || row.jobTitle || '—'}</td>
                        <td>{row.department}</td>
                        <td>{row.phone || row.email || '—'}</td>
                        <td>₹{row.dailyRate || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsedRows.length > 15 && (
                <div style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  ...and {parsedRows.length - 15} more records
                </div>
              )}
            </div>
          )}
        </div>

        <div className="catalog-modal-footer">
          <button type="button" className="catalog-btn secondary" onClick={onClose} disabled={importing}>
            Cancel
          </button>
          <button
            type="button"
            className="catalog-btn primary"
            onClick={handleImportSubmit}
            disabled={importing || !parsedRows.length}
          >
            {importing ? 'Importing Directory...' : `Import ${parsedRows.length} Records`}
          </button>
        </div>
      </div>
    </div>
  );
};

