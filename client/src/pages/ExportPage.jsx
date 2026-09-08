import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import {
  Download, FileText, Eye, AlertCircle, Menu, Minus, Plus, Maximize, RotateCw,
  Undo, Redo, Printer, MoreVertical, CheckCircle, ArrowLeft, Loader2, File, Info
} from 'lucide-react';

/* =========================================================
   CUSTOM PDF VIEWER
   ========================================================= */
const CustomPDFViewer = ({ pdfUrl }) => {
  const [pdf, setPdf] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1.0);
  const [rotation, setRotation] = useState(0);
  const [rendering, setRendering] = useState(false);
  const [pageInput, setPageInput] = useState('1');

  const mainCanvasRef = useRef(null);

  // Load PDF
  useEffect(() => {
    if (!pdfUrl || !window.pdfjsLib) return;
    const loadPdf = async () => {
      try {
        const loadingTask = window.pdfjsLib.getDocument(pdfUrl);
        const pdfDoc = await loadingTask.promise;
        setPdf(pdfDoc);
        setNumPages(pdfDoc.numPages);
        setCurrentPage(1);
        setPageInput('1');
      } catch (e) {
        console.error('Error loading PDF:', e);
      }
    };
    loadPdf();
  }, [pdfUrl]);

  // Render Main Page
  useEffect(() => {
    if (!pdf) return;
    let renderTask = null;
    const renderPage = async () => {
      setRendering(true);
      try {
        const page = await pdf.getPage(currentPage);
        const viewport = page.getViewport({ scale: zoom, rotation });
        const canvas = mainCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
          canvasContext: ctx,
          viewport: viewport
        };
        renderTask = page.render(renderContext);
        await renderTask.promise;
      } catch (e) {
        if (e.name !== 'RenderingCancelledException') {
          console.error(e);
        }
      }
      setRendering(false);
    };
    renderPage();
    return () => {
      if (renderTask) renderTask.cancel();
    };
  }, [pdf, currentPage, zoom, rotation]);

  const handleZoomIn = () => setZoom(z => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.25, 0.5));
  const handleFitPage = () => { setZoom(1); setRotation(0); };
  const handleRotate = () => setRotation(r => (r + 90) % 360);
  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = 'Screenplay.pdf';
    a.click();
  };
  const handlePrint = () => {
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = pdfUrl;
    document.body.appendChild(iframe);
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  };

  const handlePageInput = (e) => {
    setPageInput(e.target.value);
  };

  const handlePageSubmit = (e) => {
    if (e.key === 'Enter') {
      let p = parseInt(pageInput, 10);
      if (isNaN(p)) p = currentPage;
      if (p < 1) p = 1;
      if (p > numPages) p = numPages;
      setCurrentPage(p);
      setPageInput(p.toString());
    }
  };

  const Thumbnail = ({ pageNum, isSelected, onClick }) => {
    const canvasRef = useRef(null);
    useEffect(() => {
      if (!pdf) return;
      let renderTask = null;
      const renderThumb = async () => {
        try {
          const page = await pdf.getPage(pageNum);
          const viewport = page.getViewport({ scale: 0.25 });
          const canvas = canvasRef.current;
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          renderTask = page.render({ canvasContext: ctx, viewport });
          await renderTask.promise;
        } catch(e) {}
      };
      renderThumb();
      return () => { if (renderTask) renderTask.cancel(); };
    }, [pdf, pageNum]);

    return (
      <div
        onClick={onClick}
        style={{
          marginBottom: 16,
          cursor: 'pointer',
          border: isSelected ? '2px solid #00E5FF' : '2px solid transparent',
          borderRadius: 6,
          overflow: 'hidden',
          boxShadow: isSelected ? '0 0 12px rgba(0,229,255,0.3)' : '0 4px 6px rgba(0,0,0,0.3)',
          background: isSelected ? 'rgba(255,255,255,0.1)' : 'transparent',
          transition: 'all 0.2s ease',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: 4
        }}
      >
        <canvas ref={canvasRef} style={{ width: '100%', display: 'block', background: '#fff', borderRadius: 2 }} />
        <div style={{ paddingTop: 6, fontSize: '0.75rem', color: isSelected ? '#00E5FF' : '#94a3b8', fontWeight: isSelected ? 700 : 500 }}>
          Page {pageNum}
        </div>
      </div>
    );
  };

  if (!pdf) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center', background: '#0a0f1e', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
        <Loader2 className="spinner" size={32} color="#00E5FF" style={{ animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: 16, color: '#94a3b8', fontSize: '0.9rem' }}>Loading Screenplay PDF...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0a0f1e', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(0,229,255,0.2)', boxShadow: '0 20px 50px rgba(0,0,0,0.7)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(10, 14, 26, 0.95)' }}>
        <div style={{ color: '#00E5FF', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.05em' }}>SCREENPLAY PDF PREVIEW</div>
        <div style={{ color: '#94A3B8', fontSize: '0.8rem' }}>Courier 12pt Standard</div>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', background: '#1e293b', borderBottom: '1px solid #334155', gap: 12, overflowX: 'auto', flexShrink: 0 }}>
        <button className="control-btn" style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: 6, borderRadius: 4 }}><Menu size={16}/></button>
        <div style={{ width: 1, height: 20, background: '#334155', margin: '0 4px' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f8fafc', fontSize: '0.85rem' }}>
          <input
            value={pageInput}
            onChange={handlePageInput}
            onKeyDown={handlePageSubmit}
            onBlur={() => setPageInput(currentPage.toString())}
            style={{ width: 44, background: '#0f172a', border: '1px solid #334155', color: '#fff', borderRadius: 4, padding: '4px 8px', textAlign: 'center', fontSize: '0.85rem' }}
          />
          <span style={{ color: '#94a3b8' }}>/ {numPages}</span>
        </div>

        <div style={{ width: 1, height: 20, background: '#334155', margin: '0 4px' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button className="control-btn" onClick={handleZoomOut} style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: 6, borderRadius: 4 }}><Minus size={16}/></button>
          <span style={{ width: 50, textAlign: 'center', fontSize: '0.85rem', color: '#f8fafc' }}>{Math.round(zoom * 100)}%</span>
          <button className="control-btn" onClick={handleZoomIn} style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: 6, borderRadius: 4 }}><Plus size={16}/></button>
        </div>

        <button className="control-btn" onClick={handleFitPage} title="Fit to Page" style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: 6, borderRadius: 4 }}><Maximize size={16}/></button>
        <button className="control-btn" onClick={handleRotate} title="Rotate" style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: 6, borderRadius: 4 }}><RotateCw size={16}/></button>

        <div style={{ width: 1, height: 20, background: '#334155', margin: '0 4px' }} />

        <button className="control-btn" title="Undo" style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: 6, borderRadius: 4 }}><Undo size={16}/></button>
        <button className="control-btn" title="Redo" style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: 6, borderRadius: 4 }}><Redo size={16}/></button>

        <div style={{ flex: 1 }} />

        <button className="control-btn" onClick={handleDownload} title="Download" style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: 6, borderRadius: 4 }}><Download size={16}/></button>
        <button className="control-btn" onClick={handlePrint} title="Print" style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: 6, borderRadius: 4 }}><Printer size={16}/></button>
        <button className="control-btn" style={{ background: 'transparent', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: 6, borderRadius: 4 }}><MoreVertical size={16}/></button>
      </div>

      {/* Main Content Area */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', background: '#334155' }}>
        {/* Thumbnails Sidebar */}
        <div style={{ width: 140, background: '#0f172a', borderRight: '1px solid #1e293b', padding: 12, overflowY: 'auto', flexShrink: 0 }}>
          {Array.from({ length: numPages }, (_, i) => i + 1).map(p => (
            <Thumbnail
              key={p}
              pageNum={p}
              isSelected={p === currentPage}
              onClick={() => { setCurrentPage(p); setPageInput(p.toString()); }}
            />
          ))}
        </div>

        {/* PDF Canvas Viewport */}
        <div
          style={{ flex: 1, overflow: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: '32px 16px' }}
          onWheel={(e) => {
            if (e.ctrlKey || e.metaKey) {
               e.preventDefault();
               if (e.deltaY < 0) handleZoomIn();
               else handleZoomOut();
            }
          }}
        >
          <div style={{ position: 'relative', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
            <canvas ref={mainCanvasRef} style={{ display: 'block', background: '#fff' }} />
            {rendering && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Loader2 size={32} color="#00E5FF" style={{ animation: 'spin 1s linear infinite' }} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   EXPORT PAGE LAYOUT
   ========================================================= */
export const ExportPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [downloading, setDownloading] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewPdfUrl, setPreviewPdfUrl] = useState(null);
  const [pdfError, setPdfError] = useState(null);
  const [pdfjsLoaded, setPdfjsLoaded] = useState(false);

  // Load PDF.js from CDN dynamically to avoid needing npm install
  useEffect(() => {
    if (window.pdfjsLib) {
      setPdfjsLoaded(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      setPdfjsLoaded(true);
    };
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    return () => {
      if (previewPdfUrl && previewPdfUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewPdfUrl);
      }
    };
  }, [previewPdfUrl]);

  // Load PDF Preview automatically
  useEffect(() => {
    if (pdfjsLoaded) {
      handleLoadPreview();
    }
  }, [pdfjsLoaded]);

  const handleLoadPreview = async () => {
    setLoadingPreview(true);
    setPdfError(null);
    try {
      const token = localStorage.getItem('script_engine_token');
      const res = await fetch('http://localhost:5000/api/export/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ projectId })
      });

      if (!res.ok) {
        throw new Error(`PDF export failed: HTTP ${res.status}`);
      }

      const blob = await res.blob();
      if (blob.type !== 'application/pdf' && !blob.type.includes('pdf')) {
        throw new Error('Server did not return a valid PDF file.');
      }

      const blobUrl = URL.createObjectURL(blob);
      setPreviewPdfUrl(blobUrl);
    } catch (err) {
      console.error('PDF preview error:', err);
      setPdfError(err.message || 'Unable to load PDF preview. Please try again.');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleExportPDF = async () => {
    setDownloading(true);
    setPdfError(null);
    try {
      const token = localStorage.getItem('script_engine_token');
      const res = await fetch('http://localhost:5000/api/export/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ projectId })
      });

      if (!res.ok) throw new Error(`Export failed with status ${res.status}`);

      const blob = await res.blob();
      if (blob.type !== 'application/pdf' && !blob.type.includes('pdf')) {
        throw new Error('Server returned an invalid PDF format.');
      }

      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `Screenplay_${projectId}.pdf`;
      a.click();
    } catch (err) {
      setPdfError(err.message || 'Unable to export PDF document.');
    } finally {
      setDownloading(false);
    }
  };

  const handleExportTxt = async () => {
    setDownloading(true);
    try {
      const token = localStorage.getItem('script_engine_token');
      const res = await fetch('http://localhost:5000/api/export/txt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ projectId })
      });

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Screenplay_${projectId}.txt`;
      a.click();
    } catch (err) {
      console.error('TXT export error:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div className="studio-workspace-container" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <ProjectNavPanel />
        <main className="dashboard-main-pane" style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column' }}>

          <div style={{ marginBottom: 24 }}>
            <button
              onClick={() => navigate(`/projects/${projectId}/editor`)}
              className="cta-btn"
              style={{
                background: 'linear-gradient(90deg, #7C3AED 0%, #3B82F6 50%, #00E5FF 100%)',
                color: '#fff',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.85rem',
                padding: '8px 16px',
                borderRadius: 8,
                marginBottom: 16,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 4px 15px rgba(0, 229, 255, 0.2)'
              }}
            >
              <ArrowLeft size={16} /> Back to Script Editor
            </button>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0 0 8px 0', background: 'linear-gradient(90deg, #F8FAFC 0%, #00E5FF 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Export & Preview Studio
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>Preview and download industry-standard formatted screenplay files.</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, flex: 1, overflow: 'hidden' }}>
            {/* LEFT COLUMN: Export Panels (Approx 35%) */}
            <div style={{ flex: '0 0 35%', minWidth: 320, maxWidth: 450, display: 'flex', flexDirection: 'column', gap: 24, overflowY: 'auto', paddingRight: 8 }}>
              
              <div className="glass-panel" style={{ padding: 24, background: '#0a0f1e', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                {/* PDF Export Section */}
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 8, background: 'rgba(0, 229, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00E5FF', flexShrink: 0 }}>
                    <File size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#F8FAFC', margin: '0 0 6px 0' }}>Industry Standard Screenplay PDF</h4>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0 0 16px 0', lineHeight: 1.4 }}>Courier 12pt formatting with margins, scene breaks, and page numbers.</p>
                    
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <button
                        onClick={handleLoadPreview}
                        disabled={loadingPreview}
                        style={{
                          flex: 1, padding: '10px 16px', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)',
                          color: '#fff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                          fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                        onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <Eye size={16} />
                        <span>{loadingPreview ? 'Loading...' : 'Preview PDF'}</span>
                      </button>

                      <button
                        onClick={handleExportPDF}
                        disabled={downloading}
                        style={{
                          flex: 1, padding: '10px 16px', background: 'linear-gradient(90deg, #7C3AED 0%, #00E5FF 100%)', border: 'none',
                          color: '#fff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                          fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 15px rgba(0, 229, 255, 0.2)'
                        }}
                      >
                        <Download size={16} />
                        <span>{downloading ? 'Exporting...' : 'Export PDF'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '24px 0' }} />

                {/* TXT Export Section */}
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 8, background: 'rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1', flexShrink: 0 }}>
                    <FileText size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#F8FAFC', margin: '0 0 6px 0' }}>Plain Text Format (TXT)</h4>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0 0 16px 0', lineHeight: 1.4 }}>Universal text file compatible with Final Draft and Fountain tools.</p>
                    
                    <button 
                      onClick={handleExportTxt} 
                      disabled={downloading} 
                      style={{
                        width: '100%', padding: '10px 16px', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)',
                        color: '#fff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                      onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <FileText size={16} />
                      <span>Export TXT</span>
                    </button>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '24px 0' }} />

                {/* Export Info Section */}
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 8, background: 'rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1', flexShrink: 0 }}>
                    <Info size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#F8FAFC', margin: '0 0 12px 0' }}>Export Info</h4>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {[
                        'Page numbers',
                        'Scene headings',
                        'Character cues',
                        'Dialogue formatting',
                        'Industry standard margins'
                      ].map((item, idx) => (
                        <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem', color: '#cbd5e1' }}>
                          <CheckCircle size={14} color="#00E5FF" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

              </div>

              {/* Error Banner */}
              {pdfError && (
                <div style={{
                  padding: '14px 18px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.35)',
                  color: '#F87171', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem'
                }}>
                  <AlertCircle size={18} />
                  <span>{pdfError}</span>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: PDF Viewer (Approx 65%) */}
            <div style={{ flex: 1, minWidth: 400, height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {previewPdfUrl ? (
                <CustomPDFViewer pdfUrl={previewPdfUrl} />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', background: '#0a0f1e', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                  <Eye size={48} color="rgba(255,255,255,0.1)" />
                  <p style={{ marginTop: 16, color: '#94a3b8', fontSize: '0.9rem' }}>Click "Preview PDF" to generate and view</p>
                </div>
              )}
            </div>
          </div>
          
        </main>
      </div>
      <style>{`
        @media (max-width: 900px) {
          .dashboard-main-pane > div:last-child {
            flex-direction: column !important;
          }
          .dashboard-main-pane > div:last-child > div:first-child {
            width: 100% !important;
            max-width: 100% !important;
            flex: none !important;
          }
          .dashboard-main-pane > div:last-child > div:last-child {
            height: 600px !important;
            min-height: 600px !important;
            flex: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ExportPage;


