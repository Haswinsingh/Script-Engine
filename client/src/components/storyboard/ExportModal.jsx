import React, { useState } from 'react';
import { Download, FileText, Image as ImageIcon, X, Check, Film } from 'lucide-react';
import jsPDF from 'jspdf';

export const ExportModal = ({
  isOpen = false,
  onClose = () => {},
  pages = [],
  activePage = null,
  activeShot = null,
  projectTitle = 'Untitled Storyboard'
}) => {
  const [format, setFormat] = useState('pdf'); // 'pdf' | 'png' | 'jpg'
  const [scope, setScope] = useState('all'); // 'all' | 'current'
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  // Render elements to standalone canvas
  const renderElementsToCanvas = (elements = [], width = 1152, height = 648) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Pure White Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    elements.forEach(el => {
      ctx.save();
      ctx.globalAlpha = el.opacity !== undefined ? el.opacity : 1;
      ctx.strokeStyle = el.strokeColor || '#000000';
      ctx.fillStyle = el.fillColor === 'none' ? 'transparent' : (el.fillColor || 'transparent');
      ctx.lineWidth = el.strokeWidth || 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (el.type === 'stroke' && el.points && el.points.length > 0) {
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        for (let i = 1; i < el.points.length - 1; i++) {
          const midX = (el.points[i].x + el.points[i + 1].x) / 2;
          const midY = (el.points[i].y + el.points[i + 1].y) / 2;
          ctx.quadraticCurveTo(el.points[i].x, el.points[i].y, midX, midY);
        }
        if (el.points.length > 1) {
          const last = el.points[el.points.length - 1];
          ctx.lineTo(last.x, last.y);
        }
        ctx.stroke();
      } else if (el.type === 'rect') {
        if (el.fillColor && el.fillColor !== 'none') ctx.fillRect(el.x, el.y, el.width, el.height);
        ctx.strokeRect(el.x, el.y, el.width, el.height);
      } else if (el.type === 'ellipse') {
        ctx.beginPath();
        ctx.ellipse(el.x + el.width / 2, el.y + el.height / 2, Math.abs(el.width) / 2, Math.abs(el.height) / 2, 0, 0, Math.PI * 2);
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      } else if (el.type === 'text') {
        ctx.font = `${el.italic ? 'italic ' : ''}${el.bold ? 'bold ' : ''}${el.fontSize || 20}px ${el.fontFamily || 'Geist, sans-serif'}`;
        ctx.fillStyle = el.strokeColor || '#000000';
        ctx.textBaseline = 'top';
        ctx.fillText(el.text || '', el.x, el.y);
      } else if (el.type === 'image' && el._cachedImg) {
        ctx.drawImage(el._cachedImg, el.x, el.y, el.width, el.height);
      }
      ctx.restore();
    });

    return canvas;
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      if (format === 'pdf') {
        // Multi-page production PDF export
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4'
        });

        const targetShots = [];
        if (scope === 'current' && activeShot) {
          targetShots.push({ shot: activeShot, pageName: activePage?.name || 'Page 1' });
        } else {
          pages.forEach(p => {
            const shots = p.shots || p.frames || [{ id: 'shot_1', elements: p.elements || [], metadata: p.metadata || {} }];
            shots.forEach(s => targetShots.push({ shot: s, pageName: p.name || 'Board' }));
          });
        }

        targetShots.forEach((item, idx) => {
          if (idx > 0) doc.addPage();
          const { shot, pageName } = item;
          const meta = shot.metadata || {};

          // Header
          doc.setFillColor(10, 15, 30);
          doc.rect(0, 0, 297, 20, 'F');
          doc.setTextColor(0, 229, 255);
          doc.setFontSize(14);
          doc.setFont('helvetica', 'bold');
          doc.text(`SCRIPT ENGINE STORYBOARD — ${projectTitle.toUpperCase()}`, 15, 13);
          doc.setTextColor(148, 163, 184);
          doc.setFontSize(9);
          doc.setFont('helvetica', 'normal');
          doc.text(`${pageName} • Shot ${meta.shot || idx + 1}`, 250, 13);

          // Storyboard Frame Drawing
          const canvas = renderElementsToCanvas(shot.elements || [], 1152, 648);
          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          doc.setDrawColor(200, 200, 200);
          doc.rect(14, 25, 172, 98);
          doc.addImage(imgData, 'JPEG', 15, 26, 170, 96);

          // Metadata Table (Right Side)
          doc.setFillColor(248, 250, 252);
          doc.rect(194, 25, 90, 165, 'F');
          doc.setDrawColor(226, 232, 240);
          doc.rect(194, 25, 90, 165);

          doc.setTextColor(15, 23, 42);
          doc.setFontSize(10);
          doc.setFont('helvetica', 'bold');
          doc.text('SHOT SPECIFICATIONS', 200, 35);

          const renderRow = (label, val, y) => {
            doc.setFontSize(7.5);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(100, 116, 139);
            doc.text(label, 200, y);
            doc.setFontSize(8.5);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(15, 23, 42);
            doc.text(String(val || '—'), 200, y + 4.5);
          };

          renderRow('SCENE / SHOT', `Scene ${meta.scene || '1'}  •  Shot ${meta.shot || '1'}`, 44);
          renderRow('LOCATION', meta.location || 'INT. STUDIO', 56);
          renderRow('SHOT TYPE', meta.shotType || 'Medium Shot', 68);
          renderRow('CAMERA ANGLE', meta.cameraAngle || 'Eye Level', 80);
          renderRow('CAMERA MOVEMENT', meta.cameraMovement || 'Static', 92);
          renderRow('FOCAL LENS', meta.lens || '35mm Prime', 104);
          renderRow('CHARACTERS', meta.characters || '—', 116);

          // Notes below image
          doc.setFillColor(248, 250, 252);
          doc.rect(15, 130, 170, 60, 'F');
          doc.setDrawColor(226, 232, 240);
          doc.rect(15, 130, 170, 60);

          doc.setFontSize(8);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(100, 116, 139);
          doc.text('ACTION / DESCRIPTION', 20, 138);
          doc.setFontSize(8.5);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(15, 23, 42);
          const actionLines = doc.splitTextToSize(meta.action || 'No action notes recorded.', 160);
          doc.text(actionLines, 20, 144);

          doc.setFontSize(8);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(100, 116, 139);
          doc.text('DIALOGUE / AUDIO CUES', 20, 166);
          doc.setFontSize(8.5);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(15, 23, 42);
          const dialogueLines = doc.splitTextToSize(meta.dialogue || '—', 160);
          doc.text(dialogueLines, 20, 172);

          // Footer
          doc.setFontSize(7);
          doc.setTextColor(148, 163, 184);
          doc.text(`Generated with Script Engine • Page ${idx + 1} of ${targetShots.length}`, 15, 202);
        });

        doc.save(`${projectTitle.replace(/\s+/g, '_')}_Storyboard.pdf`);
      } else {
        // High-res Image Export (PNG / JPG)
        const currentElements = activeShot?.elements || [];
        const canvas = renderElementsToCanvas(currentElements, 1920, 1080);
        const mime = format === 'png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mime, 0.95);
        const link = document.createElement('a');
        link.download = `${projectTitle.replace(/\s+/g, '_')}_Shot.${format}`;
        link.href = dataUrl;
        link.click();
      }
    } catch (err) {
      console.error('Export failed:', err);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
      onClose();
    }
  };

  return (
    <div className="sb-modal-backdrop" onClick={onClose}>
      <div className="sb-modal-container" style={{ width: 480 }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="sb-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Download size={18} color="#00E5FF" />
            <span>Export Production Storyboard</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="sb-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Format Selection */}
          <div>
            <div className="sb-popover-title">Export Format</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 6 }}>
              {[
                { id: 'pdf', label: 'PDF Book', icon: FileText },
                { id: 'png', label: 'PNG Image', icon: ImageIcon },
                { id: 'jpg', label: 'JPG Image', icon: ImageIcon }
              ].map(fmt => {
                const Icon = fmt.icon;
                return (
                  <button
                    key={fmt.id}
                    className={`sb-shape-item-btn ${format === fmt.id ? 'active' : ''}`}
                    onClick={() => setFormat(fmt.id)}
                  >
                    <Icon size={18} />
                    <span>{fmt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scope Selection */}
          <div>
            <div className="sb-popover-title">Scope</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <button
                className={`sb-tool-btn ${scope === 'all' ? 'active' : ''}`}
                style={{ flex: 1 }}
                onClick={() => setScope('all')}
              >
                Entire Storyboard ({pages.length} Pages)
              </button>
              <button
                className={`sb-tool-btn ${scope === 'current' ? 'active' : ''}`}
                style={{ flex: 1 }}
                onClick={() => setScope('current')}
              >
                Current Shot Only
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sb-modal-footer">
          <button className="sb-tool-btn" onClick={onClose} disabled={isExporting}>
            Cancel
          </button>
          <button
            className="sb-add-page-btn"
            style={{ padding: '6px 16px' }}
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export Now'}
          </button>
        </div>
      </div>
    </div>
  );
};
