import React, { useState, useEffect, useRef } from 'react';
import {
  Folder,
  Image as ImageIcon,
  Search,
  Upload,
  X,
  Plus,
  Loader2,
  Sparkles,
  GripVertical,
  Tag,
  CheckCircle2,
  FileText
} from 'lucide-react';
import { getProjectFiles, uploadProjectFile, resolveImageUrl } from '../../services/fileService';

const CATEGORIES = [
  'All',
  'Scene References',
  'Character References',
  'Location References',
  'Storyboard Images',
  'Other Images'
];

export const ProjectFilesDrawer = ({
  isOpen,
  onClose,
  projectId,
  onInsertImage
}) => {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && projectId) {
      loadFiles();
    }
  }, [isOpen, projectId]);

  const loadFiles = async () => {
    setIsLoading(true);
    try {
      const data = await getProjectFiles(projectId || 'demo');
      setFiles(data || []);
    } catch (err) {
      console.warn('Failed to fetch files in drawer:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WebP, GIF)');
      return;
    }

    setIsUploading(true);
    try {
      const uploaded = await uploadProjectFile(projectId || 'demo', {
        file,
        category: selectedCategory === 'All' ? 'Scene References' : selectedCategory,
        caption: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
      });
      setFiles((prev) => [uploaded, ...prev]);
      setUploadNotice(`Uploaded "${uploaded.caption || uploaded.originalName}"`);
      setTimeout(() => setUploadNotice(''), 3000);
    } catch (err) {
      console.error('Drawer upload failed:', err);
      alert('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredFiles = files.filter((f) => {
    const isImage = f.mimeType?.startsWith('image/') || f.category?.includes('Reference') || f.url;
    if (!isImage) return false;

    if (selectedCategory !== 'All') {
      if (f.category !== selectedCategory) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = f.originalName?.toLowerCase().includes(q);
      const matchCap = f.caption?.toLowerCase().includes(q);
      const matchDesc = f.description?.toLowerCase().includes(q);
      if (!matchName && !matchCap && !matchDesc) return false;
    }

    return true;
  });

  if (!isOpen) return null;

  return (
    <aside
      className="project-files-drawer"
      aria-label="Project Files & Media Drawer"
      style={{
        position: 'fixed',
        top: '64px',
        right: 0,
        bottom: 0,
        width: '340px',
        maxWidth: '90vw',
        background: 'rgba(7, 14, 27, 0.96)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderLeft: '1px solid rgba(0, 229, 255, 0.25)',
        boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.65), 0 0 20px rgba(0, 229, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 100,
        animation: 'slideInRight 220ms cubic-bezier(0.16, 1, 0.3, 1) forwards'
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px 18px 12px 18px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Folder size={18} color="#00E5FF" />
          <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#F8FAFC', letterSpacing: '0.02em' }}>
            PROJECT FILES
          </span>
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: '9999px',
              background: 'rgba(0, 229, 255, 0.15)',
              color: '#00E5FF',
              border: '1px solid rgba(0, 229, 255, 0.3)'
            }}
          >
            {filteredFiles.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#94A3B8',
            cursor: 'pointer',
            padding: '4px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'color 0.15s ease'
          }}
          title="Close Files Drawer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Drag & Drop Guidance Callout */}
      <div
        style={{
          padding: '10px 14px',
          margin: '12px 14px 6px 14px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.08) 0%, rgba(124, 58, 237, 0.08) 100%)',
          border: '1px dashed rgba(0, 229, 255, 0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '0.76rem',
          color: '#CBD5E1',
          lineHeight: 1.35,
          flexShrink: 0
        }}
      >
        <Sparkles size={16} color="#00E5FF" style={{ flexShrink: 0 }} />
        <span>
          <strong>Drag & Drop Ready:</strong> Drag any image directly onto screenplay pages to insert it anywhere.
        </span>
      </div>

      {/* Upload & Search Bar */}
      <div style={{ padding: '8px 14px', display: 'flex', gap: '8px', flexShrink: 0 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={14} color="#64748B" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search images..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              height: '34px',
              paddingLeft: '32px',
              paddingRight: '10px',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#F8FAFC',
              fontSize: '0.8rem',
              outline: 'none'
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          style={{
            height: '34px',
            padding: '0 12px',
            borderRadius: '8px',
            border: '1px solid rgba(0, 229, 255, 0.35)',
            background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.2) 0%, rgba(33, 150, 243, 0.2) 100%)',
            color: '#00E5FF',
            fontSize: '0.78rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            whiteSpace: 'nowrap'
          }}
          title="Upload new image to Project Files"
        >
          {isUploading ? <Loader2 size={13} className="spin-animation" /> : <Upload size={13} />}
          <span>Upload</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          style={{ display: 'none' }}
          onChange={handleFileUpload}
        />
      </div>

      {uploadNotice && (
        <div
          style={{
            margin: '0 14px 6px 14px',
            padding: '6px 10px',
            borderRadius: '6px',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            color: '#10B981',
            fontSize: '0.72rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <CheckCircle2 size={12} />
          <span>{uploadNotice}</span>
        </div>
      )}

      {/* Category Filter Pills */}
      <div
        style={{
          display: 'flex',
          gap: '6px',
          padding: '4px 14px 10px 14px',
          overflowX: 'auto',
          flexShrink: 0,
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
        }}
      >
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: '4px 9px',
              borderRadius: '6px',
              border: selectedCategory === cat ? '1px solid #00E5FF' : '1px solid rgba(255, 255, 255, 0.08)',
              background: selectedCategory === cat ? 'rgba(0, 229, 255, 0.18)' : 'rgba(255, 255, 255, 0.03)',
              color: selectedCategory === cat ? '#00E5FF' : '#94A3B8',
              fontSize: '0.7rem',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Files List / Draggable Cards */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}
      >
        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', gap: '8px', color: '#94A3B8', fontSize: '0.8rem' }}>
            <Loader2 size={24} className="spin-animation" color="#00E5FF" />
            <span>Loading project files...</span>
          </div>
        ) : filteredFiles.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', gap: '8px', color: '#64748B', textAlign: 'center', padding: '0 20px' }}>
            <ImageIcon size={36} color="rgba(255, 255, 255, 0.15)" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#94A3B8' }}>No images found</span>
            <span style={{ fontSize: '0.72rem' }}>Upload scene concepts or reference images to drag into your script.</span>
          </div>
        ) : (
          filteredFiles.map((file) => {
            const displayUrl = resolveImageUrl(file.url);
            return (
              <div
                key={file.fileId || file._id}
                className="drawer-file-card"
                draggable={true}
                onDragStart={(e) => {
                  e.dataTransfer.setData(
                    'application/json',
                    JSON.stringify({
                      type: 'se_project_file',
                      file: {
                        fileId: file.fileId || file._id,
                        url: file.url,
                        caption: file.caption || file.originalName,
                        description: file.description || '',
                        category: file.category || 'Scene References'
                      }
                    })
                  );
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  cursor: 'grab',
                  transition: 'all 0.18s ease',
                  position: 'relative'
                }}
              >
                {/* Thumbnail */}
                <div style={{ position: 'relative', height: '110px', background: '#030812', overflow: 'hidden' }}>
                  <img
                    src={displayUrl}
                    alt={file.caption || file.originalName}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    loading="lazy"
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '6px',
                      left: '6px',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      background: 'rgba(5, 12, 24, 0.85)',
                      border: '1px solid rgba(0, 229, 255, 0.3)',
                      color: '#00E5FF',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Tag size={9} />
                    <span>{file.category || 'Reference'}</span>
                  </div>

                  <div
                    style={{
                      position: 'absolute',
                      top: '6px',
                      right: '6px',
                      padding: '3px',
                      borderRadius: '4px',
                      background: 'rgba(5, 12, 24, 0.85)',
                      color: '#94A3B8'
                    }}
                    title="Drag this image into script"
                  >
                    <GripVertical size={13} />
                  </div>
                </div>

                {/* Info & Quick Insert Button */}
                <div style={{ padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <div style={{ overflow: 'hidden' }}>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: '#F8FAFC',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                      title={file.caption || file.originalName}
                    >
                      {file.caption || file.originalName}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: '#64748B' }}>
                      Drag anywhere into screenplay
                    </div>
                  </div>

                  {onInsertImage && (
                    <button
                      type="button"
                      onClick={() => onInsertImage(file)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: '1px solid rgba(0, 229, 255, 0.35)',
                        background: 'rgba(0, 229, 255, 0.12)',
                        color: '#00E5FF',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                      title="Insert at current cursor position"
                    >
                      <Plus size={11} />
                      <span>Insert</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
