import React, { useState } from 'react';
import { Upload, X, Image as ImageIcon, Sparkles, Check } from 'lucide-react';

const CINEMATIC_PRESETS = [
  {
    id: 'preset_1',
    title: 'Character Silhouette',
    category: 'Characters',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'preset_2',
    title: 'Cyberpunk Alley',
    category: 'Environments',
    url: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'preset_3',
    title: 'Cinematic Car Interior',
    category: 'Interiors',
    url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'preset_4',
    title: 'Dramatic Close Up',
    category: 'Shots',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'preset_5',
    title: 'Futuristic Skyline',
    category: 'Environments',
    url: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'preset_6',
    title: 'Noir Shadow Figure',
    category: 'Characters',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop&q=80'
  }
];

export const MediaLibraryModal = ({
  isOpen = false,
  onClose = () => {},
  onSelectImage = () => {}
}) => {
  const [selectedTab, setSelectedTab] = useState('upload'); // 'upload' | 'presets'
  const [dragActive, setDragActive] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = (file) => {
    if (!file) return;
    if (!file.type.match('image.*')) {
      alert('Please select an image file (PNG, JPG, JPEG, WEBP)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      onSelectImage(e.target.result);
      onClose();
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="sb-modal-backdrop" onClick={onClose}>
      <div className="sb-modal-container" style={{ width: 640 }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="sb-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ImageIcon size={18} color="#00E5FF" />
            <span>Import Image & Reference Media</span>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle, rgba(15,23,42,0.1))', background: 'var(--bg-surface-dark, #F8FAFC)', padding: '0 16px' }}>
          <button
            className={`sb-tool-btn ${selectedTab === 'upload' ? 'active' : ''}`}
            style={{ borderRadius: 0, borderBottom: selectedTab === 'upload' ? '2px solid var(--color-cyan, #0284C7)' : 'none', height: 42 }}
            onClick={() => setSelectedTab('upload')}
          >
            <Upload size={14} /> Upload Device File
          </button>
          <button
            className={`sb-tool-btn ${selectedTab === 'presets' ? 'active' : ''}`}
            style={{ borderRadius: 0, borderBottom: selectedTab === 'presets' ? '2px solid var(--color-cyan, #0284C7)' : 'none', height: 42 }}
            onClick={() => setSelectedTab('presets')}
          >
            <Sparkles size={14} /> Storyboard Presets
          </button>
        </div>

        {/* Body */}
        <div className="sb-modal-body">
          {selectedTab === 'upload' ? (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              style={{
                border: dragActive ? '2px dashed #00E5FF' : '2px dashed rgba(255,255,255,0.15)',
                borderRadius: 8,
                padding: '40px 20px',
                textAlign: 'center',
                background: dragActive ? 'rgba(0,229,255,0.05)' : 'rgba(255,255,255,0.02)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
                cursor: 'pointer'
              }}
              onClick={() => document.getElementById('sb-file-input').click()}
            >
              <Upload size={32} style={{ color: "var(--color-cyan, #0284C7)" }} />
              <div>
                <div style={{ color: 'var(--text-main, #0F172A)', fontWeight: 600, fontSize: '0.9rem' }}>
                  Click to choose an image or drag & drop here
                </div>
                <div style={{ color: 'var(--text-dim, #64748B)', fontSize: '0.75rem', marginTop: 4 }}>
                  Supports PNG, JPG, JPEG, WEBP up to 25MB
                </div>
              </div>
              <input
                id="sb-file-input"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
              />
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {CINEMATIC_PRESETS.map((preset) => (
                <div
                  key={preset.id}
                  onClick={() => {
                    onSelectImage(preset.url);
                    onClose();
                  }}
                  style={{
                    background: '#0F172A',
                    borderRadius: 6,
                    overflow: 'hidden',
                    border: '1px solid rgba(255,255,255,0.08)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = '#00E5FF'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
                >
                  <img
                    src={preset.url}
                    alt={preset.title}
                    style={{ width: '100%', height: 90, objectFit: 'cover' }}
                  />
                  <div style={{ padding: '8px 10px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-main, #0F172A)' }}>{preset.title}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-dim, #64748B)' }}>{preset.category}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
