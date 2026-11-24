import React, { useState } from 'react';
import { X, UploadCloud, FileText, CheckCircle, AlertTriangle, Download } from 'lucide-react';

export const CatalogImportModal = ({ isOpen, onClose, onImportSuccess, projectId }) => {
  const [csvText, setCsvText] = useState('');
  const [parsedRows, setParsedRows] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        setCsvText(content);
        parseCSV(content);
      }
    };
    reader.readAsText(file);
  };

  const parseCSV = (text) => {
    try {
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        setError('CSV must contain a header row and at least one data record.');
        return;
      }

      const headers = lines[0].split(',').map((h) => h.replace(/^["']|["']$/g, '').trim().toLowerCase());
      const rows = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map((v) => v.replace(/^["']|["']$/g, '').trim());
        const row = {};
        headers.forEach((h, idx) => {
          row[h] = values[idx] || '';
        });

        // Normalize common column names
        const item = {
          name: row['item name'] || row['name'] || row['item'] || '',
          category: row['category'] || 'Props',
          description: row['description'] || row['desc'] || '',
          itemCode: row['item code'] || row['code'] || row['ref id'] || '',
          status: row['status'] || 'Required',
          priority: row['priority'] || 'Medium',
          associatedScenes: row['associated scenes'] || row['scenes'] || '',
          shootDays: row['shoot days'] || row['days'] || '',
          estimatedCost: parseFloat(row['estimated cost'] || row['cost'] || row['budget'] || 0) || 0,
          actualCost: parseFloat(row['actual cost'] || 0) || 0,
          vendor: row['vendor'] || '',
          responsibleDepartment: row['department'] || 'Art Department'
        };

        if (item.name) rows.push(item);
      }

      setParsedRows(rows);
      setError('');
    } catch (err) {
      setError('Failed to parse CSV file: ' + err.message);
    }
  };

  const handleExecuteImport = async () => {
    if (!parsedRows.length) return;
    setIsProcessing(true);
    setError('');

    try {
      const res = await onImportSuccess(parsedRows);
      setImportResult(res);
    } catch (err) {
      setError(err.message || 'Import failed on server');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadSampleTemplate = () => {
    const sample = `Item Name,Category,Description,Item Code,Status,Priority,Associated Scenes,Shoot Days,Estimated Cost,Department,Vendor\nVintage Brass Lamp,Props,Observation desk lamp,PROP-012,Confirmed,High,"Scene 1, Scene 2","Day 1, Day 2",2500,Art Department,Vintage Antiques Hub\nAelia Tactical Coat,Wardrobe,Weather-treated coat,WARD-004,In Use,Critical,"Scene 1, Scene 2","Day 1, Day 2",4000,Costume & Wardrobe,CineWardrobe\nAlexa Mini LF Camera,Equipment,Cinema camera package,EQP-001,Rented,Critical,"Scene 1","Day 1",15000,Camera,Prime Optics Rentals`;
    const blob = new Blob([sample], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scriptengine_catalog_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="catalog-modal-overlay" onClick={onClose}>
      <div className="catalog-modal-content" style={{ width: 720 }} onClick={(e) => e.stopPropagation()}>
        <div className="catalog-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <UploadCloud size={20} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Import Production Inventory (CSV)
            </h3>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div className="catalog-modal-body">
          {importResult ? (
            <div style={{ textAlign: 'center', padding: '30px 20px' }}>
              <CheckCircle size={48} style={{ color: '#4ADE80', margin: '0 auto 16px auto' }} />
              <h3 style={{ color: 'var(--text-main)', marginBottom: 8 }}>Import Completed Successfully</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {importResult.message || `Imported ${importResult.importedCount} production assets.`}
              </p>
              {importResult.errors && importResult.errors.length > 0 && (
                <div style={{ textAlign: 'left', marginTop: 16, padding: 12, background: 'rgba(239, 68, 68, 0.1)', borderRadius: 8, fontSize: '0.8rem', color: '#F87171' }}>
                  <strong>Skipped {importResult.errors.length} records due to validation errors.</strong>
                </div>
              )}
              <button type="button" onClick={onClose} className="catalog-btn primary" style={{ marginTop: 20 }}>
                Done
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Upload a CSV file or paste spreadsheet contents.
                </span>
                <button
                  type="button"
                  onClick={downloadSampleTemplate}
                  className="catalog-btn secondary"
                  style={{ height: 30, fontSize: '0.78rem' }}
                >
                  <Download size={13} /> Sample CSV Template
                </button>
              </div>

              {/* Upload Dropzone */}
              <label
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '28px',
                  border: '2px dashed var(--border-subtle, rgba(255,255,255,0.15))',
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.02)',
                  cursor: 'pointer',
                  transition: 'all 160ms ease'
                }}
              >
                <UploadCloud size={32} style={{ color: 'var(--color-cyan, #00E5FF)', marginBottom: 8 }} />
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  Choose CSV file to import
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Supports UTF-8 comma-separated CSV with headers
                </span>
                <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>

              {/* Paste Text Area */}
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  Or paste CSV content directly:
                </label>
                <textarea
                  rows={4}
                  placeholder={`Item Name,Category,Status,Estimated Cost,Shoot Days\nVintage Lamp,Props,Confirmed,2500,"Day 1, Day 2"`}
                  value={csvText}
                  onChange={(e) => {
                    setCsvText(e.target.value);
                    parseCSV(e.target.value);
                  }}
                  style={{
                    width: '100%',
                    padding: 10,
                    background: 'var(--clay-bg-well, rgba(5,10,20,0.6))',
                    border: '1px solid var(--border-subtle, rgba(255,255,255,0.1))',
                    borderRadius: 8,
                    color: 'var(--text-main)',
                    fontSize: '0.8rem',
                    fontFamily: 'var(--font-mono)'
                  }}
                />
              </div>

              {error && (
                <div style={{ padding: '8px 12px', background: 'rgba(239, 68, 68, 0.15)', borderRadius: 8, color: '#F87171', fontSize: '0.82rem' }}>
                  {error}
                </div>
              )}

              {/* Preview Table */}
              {parsedRows.length > 0 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      Preview: {parsedRows.length} valid records detected
                    </span>
                  </div>
                  <div style={{ maxHeight: 160, overflowY: 'auto', border: '1px solid var(--border-subtle, rgba(255,255,255,0.1))', borderRadius: 8 }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                      <thead>
                        <tr style={{ background: 'rgba(0,0,0,0.3)', textAlign: 'left', color: 'var(--text-muted)' }}>
                          <th style={{ padding: '6px 10px' }}>Name</th>
                          <th style={{ padding: '6px 10px' }}>Category</th>
                          <th style={{ padding: '6px 10px' }}>Status</th>
                          <th style={{ padding: '6px 10px' }}>Cost</th>
                          <th style={{ padding: '6px 10px' }}>Department</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parsedRows.slice(0, 10).map((r, i) => (
                          <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <td style={{ padding: '6px 10px', color: 'var(--text-main)' }}>{r.name}</td>
                            <td style={{ padding: '6px 10px', color: 'var(--text-muted)' }}>{r.category}</td>
                            <td style={{ padding: '6px 10px' }}>{r.status}</td>
                            <td style={{ padding: '6px 10px', color: 'var(--color-cyan)' }}>₹{r.estimatedCost}</td>
                            <td style={{ padding: '6px 10px', color: 'var(--text-muted)' }}>{r.responsibleDepartment}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {!importResult && (
          <div className="catalog-modal-footer">
            <button type="button" onClick={onClose} className="catalog-btn secondary" disabled={isProcessing}>
              Cancel
            </button>
            <button
              type="button"
              onClick={handleExecuteImport}
              className="catalog-btn primary"
              disabled={isProcessing || parsedRows.length === 0}
            >
              {isProcessing ? 'Importing Assets...' : `Import ${parsedRows.length} Items`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

