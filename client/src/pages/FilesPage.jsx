import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { BackToScriptEditor } from '../components/common/BackToScriptEditor';
import { useProject } from '../context/ProjectContext';
import {
  Folder,
  FolderOpen,
  Image as ImageIcon,
  FileCode,
  FileText,
  Film,
  Plus,
  Search,
  Upload,
  Download,
  Trash2,
  Maximize2,
  Check,
  ChevronRight,
  Filter,
  FileUp,
  Tag,
  Loader2,
  ArrowRight,
  Sparkles,
  X,
  ExternalLink
} from 'lucide-react';
import {
  getProjectFiles,
  uploadProjectFile,
  deleteProjectFile,
  resolveImageUrl
} from '../services/fileService';

const TREE_SECTIONS = [
  { id: 'all', label: 'All Project Files', icon: Folder },
  { id: 'scripts', label: 'Scripts', icon: FileCode },
  {
    id: 'images',
    label: 'Images & References',
    icon: ImageIcon,
    subCategories: [
      'All Images',
      'Scene References',
      'Character References',
      'Location References',
      'Storyboard Images',
      'Other Images'
    ]
  },
  { id: 'media', label: 'Media', icon: Film },
  { id: 'documents', label: 'Documents', icon: FileText }
];

export const FilesPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { activeProject, loadProjectData } = useProject();

  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState('images');
  const [activeSubCategory, setActiveSubCategory] = useState('All Images');
  const [isImagesTreeExpanded, setIsImagesTreeExpanded] = useState(true);

  // Upload modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadCategory, setUploadCategory] = useState('Scene References');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [selectedUploadFile, setSelectedUploadFile] = useState(null);
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  // Preview modal state
  const [previewFile, setPreviewFile] = useState(null);

  // Success toast state
  const [toastMessage, setToastMessage] = useState('');

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (projectId) {
      loadProjectData(projectId);
      fetchFiles();
    }
  }, [projectId]);

  const fetchFiles = async () => {
    setIsLoading(true);
    try {
      const data = await getProjectFiles(projectId);
      setFiles(data);
    } catch (err) {
      console.warn('Failed to fetch project files:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Filter files based on tree selection and search query
  const filteredFiles = files.filter((file) => {
    // Search query filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = file.originalName?.toLowerCase().includes(q);
      const matchCap = file.caption?.toLowerCase().includes(q);
      const matchDesc = file.description?.toLowerCase().includes(q);
      const matchCat = file.category?.toLowerCase().includes(q);
      if (!matchName && !matchCap && !matchDesc && !matchCat) return false;
    }

    // Section filter
    if (activeSection === 'all') return true;
    if (activeSection === 'scripts') return file.category === 'Scripts';
    if (activeSection === 'media') return file.category === 'Media';
    if (activeSection === 'documents') return file.category === 'Documents';

    if (activeSection === 'images') {
      if (activeSubCategory === 'All Images') {
        return (
          file.category?.includes('Reference') ||
          file.category?.includes('Image') ||
          file.category?.includes('Storyboard') ||
          file.mimeType?.startsWith('image/')
        );
      }
      return file.category === activeSubCategory;
    }

    return true;
  });

  // Calculate storage stats
  const totalSizeBytes = files.reduce((acc, f) => acc + (f.fileSize || 0), 0);
  const totalSizeMB = (totalSizeBytes / (1024 * 1024)).toFixed(2);
  const totalImageCount = files.filter((f) => f.mimeType?.startsWith('image/') || f.category?.includes('Reference')).length;

  // Insert existing image into active screenplay (Scenario B)
  const handleInsertIntoScreenplay = (file) => {
    navigate(`/projects/${projectId}/editor?insertFileId=${file.fileId || file._id}`);
  };

  // Delete file handler
  const handleDeleteFile = async (fileId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this file? (Inserted script blocks will keep their text).')) {
      return;
    }

    try {
      await deleteProjectFile(fileId);
      setFiles((prev) => prev.filter((f) => f._id !== fileId && f.fileId !== fileId));
      showToast('File deleted from Project Files.');
    } catch (err) {
      alert('Failed to delete file: ' + err.message);
    }
  };

  // File upload handlers
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processUploadFile(file);
  };

  const processUploadFile = (file) => {
    setSelectedUploadFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadPreviewUrl(e.target.result);
      if (!uploadCaption) {
        setUploadCaption(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUploadFile && !uploadPreviewUrl) return;

    setIsUploading(true);
    try {
      const newFile = await uploadProjectFile(projectId, {
        file: selectedUploadFile,
        data: uploadPreviewUrl,
        originalName: selectedUploadFile?.name || 'uploaded_image.png',
        mimeType: selectedUploadFile?.type || 'image/png',
        category: uploadCategory,
        caption: uploadCaption.trim(),
        description: uploadDescription.trim()
      });

      setFiles((prev) => [newFile, ...prev]);
      setIsUploadModalOpen(false);
      setSelectedUploadFile(null);
      setUploadPreviewUrl('');
      setUploadCaption('');
      setUploadDescription('');
      showToast('File uploaded to Project Files!');
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="studio-app-root">
      <Navbar />

      <div className="studio-workspace-container">
        <Sidebar />
        <ProjectNavPanel />

        <main className="dashboard-main-pane files-manager-workspace">
          {/* Top Bar with Breadcrumbs & Action Button */}
          <div className="files-header-row">
            <div className="files-title-group">
              <BackToScriptEditor />
              <h1 className="glow-text-gradient files-page-title">
                Project Files & References
              </h1>
              <p className="files-page-subtitle">
                Organized reference imagery, scene concept art, character models, scripts, and production documents.
              </p>
            </div>

            <div className="files-header-actions">
              <button
                type="button"
                className="neu-glass-btn neu-glass-btn-primary"
                onClick={() => setIsUploadModalOpen(true)}
              >
                <Plus size={16} />
                <span>Upload New File</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="files-metrics-grid">
            <div className="files-metric-card">
              <span className="metric-label">Total Stored Files</span>
              <span className="metric-value">{files.length}</span>
            </div>
            <div className="files-metric-card">
              <span className="metric-label">Visual References</span>
              <span className="metric-value highlight-cyan">{totalImageCount}</span>
            </div>
            <div className="files-metric-card">
              <span className="metric-label">Storage Consumed</span>
              <span className="metric-value">{totalSizeMB} MB</span>
            </div>
          </div>

          {/* Main Two-Column Files Explorer */}
          <div className="files-explorer-container">
            {/* Left Category Tree */}
            <aside className="files-tree-sidebar">
              <div className="files-tree-header">
                <FolderOpen size={14} color="#00E5FF" />
                <span>PROJECT DIRECTORY</span>
              </div>

              <div className="files-tree-list">
                {TREE_SECTIONS.map((section) => {
                  const Icon = section.icon;
                  const isSectionActive = activeSection === section.id;

                  if (section.id === 'images') {
                    return (
                      <div key={section.id} className="files-tree-group">
                        <button
                          type="button"
                          className={`files-tree-item ${isSectionActive ? 'active' : ''}`}
                          onClick={() => {
                            setActiveSection('images');
                            setIsImagesTreeExpanded(!isImagesTreeExpanded);
                          }}
                        >
                          <Icon size={16} className="tree-icon" />
                          <span className="tree-label">{section.label}</span>
                          <ChevronRight
                            size={13}
                            className={`tree-arrow ${isImagesTreeExpanded ? 'open' : ''}`}
                          />
                        </button>

                        {isImagesTreeExpanded && (
                          <div className="files-sub-tree">
                            {section.subCategories.map((sub) => {
                              const isSubActive = isSectionActive && activeSubCategory === sub;
                              return (
                                <button
                                  key={sub}
                                  type="button"
                                  className={`files-sub-item ${isSubActive ? 'active' : ''}`}
                                  onClick={() => {
                                    setActiveSection('images');
                                    setActiveSubCategory(sub);
                                  }}
                                >
                                  <span className="sub-dot" />
                                  <span className="sub-label">{sub}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`files-tree-item ${isSectionActive ? 'active' : ''}`}
                      onClick={() => setActiveSection(section.id)}
                    >
                      <Icon size={16} className="tree-icon" />
                      <span className="tree-label">{section.label}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Files Grid & Explorer Area */}
            <section className="files-content-pane">
              {/* Filter & Search Bar */}
              <div className="files-filter-bar">
                <div className="files-search-input-wrap">
                  <Search size={15} color="#64748B" />
                  <input
                    type="text"
                    className="files-search-input"
                    placeholder="Search by filename, caption, category..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="files-search-clear"
                      onClick={() => setSearchQuery('')}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div className="active-view-badge">
                  <span>{activeSection === 'images' ? activeSubCategory : activeSection.toUpperCase()}</span>
                  <span className="active-count-pill">{filteredFiles.length}</span>
                </div>
              </div>

              {/* Files Grid View */}
              {isLoading ? (
                <div className="files-loading-state">
                  <Loader2 size={32} className="spin-animation" color="#00E5FF" />
                  <span>Loading project assets...</span>
                </div>
              ) : filteredFiles.length === 0 ? (
                <div className="files-empty-state">
                  <FolderOpen size={48} color="rgba(255,255,255,0.15)" />
                  <h3>No files in this category</h3>
                  <p>Upload visual references or concept images to organize your screenplay.</p>
                  <button
                    type="button"
                    className="neu-glass-btn"
                    onClick={() => setIsUploadModalOpen(true)}
                  >
                    <Plus size={14} /> Upload First File
                  </button>
                </div>
              ) : (
                <div className="files-display-grid">
                  {filteredFiles.map((file) => {
                    const isImg = file.mimeType?.startsWith('image/') || file.category?.includes('Reference') || file.url;
                    const displayUrl = resolveImageUrl(file.url);

                    return (
                      <div
                        key={file.fileId || file._id}
                        className="file-master-card"
                        draggable={isImg}
                        onDragStart={(e) => {
                          if (isImg) {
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
                          }
                        }}
                        onClick={() => setPreviewFile(file)}
                      >
                        {/* Thumbnail View */}
                        <div className="file-master-thumb">
                          {isImg ? (
                            <img
                              src={displayUrl}
                              alt={file.originalName}
                              className="thumb-image"
                              loading="lazy"
                            />
                          ) : (
                            <div className="thumb-fallback">
                              <FileText size={32} color="#00E5FF" />
                            </div>
                          )}

                          <span className="thumb-category-tag">
                            {file.category || 'Reference'}
                          </span>

                          {/* Quick Hover Action Overlay */}
                          <div className="thumb-hover-overlay">
                            {isImg && (
                              <button
                                type="button"
                                className="action-pill-btn primary"
                                title="Insert into Screenplay at active cursor"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleInsertIntoScreenplay(file);
                                }}
                              >
                                <Sparkles size={12} />
                                <span>Insert in Script</span>
                              </button>
                            )}

                            <button
                              type="button"
                              className="action-icon-circle"
                              title="Full Preview"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewFile(file);
                              }}
                            >
                              <Maximize2 size={13} />
                            </button>

                            <button
                              type="button"
                              className="action-icon-circle delete-btn"
                              title="Delete from Project Files"
                              onClick={(e) => handleDeleteFile(file.fileId || file._id, e)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        {/* File Details */}
                        <div className="file-master-info">
                          <h4 className="file-master-title" title={file.caption || file.originalName}>
                            {file.caption || file.originalName}
                          </h4>
                          {file.description && (
                            <p className="file-master-desc" title={file.description}>
                              {file.description}
                            </p>
                          )}
                          <div className="file-master-footer">
                            <span className="file-master-size">
                              {(file.fileSize / 1024).toFixed(0)} KB
                            </span>
                            <span className="file-master-date">
                              {new Date(file.createdAt || Date.now()).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      {/* UPLOAD MODAL DIALOGUE */}
      {isUploadModalOpen && (
        <div
          className="insert-image-modal-backdrop"
          onClick={() => setIsUploadModalOpen(false)}
        >
          <div
            className="insert-image-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 580 }}
          >
            <div className="insert-image-header">
              <div className="insert-image-title-group">
                <div className="insert-image-icon-badge">
                  <Upload size={18} color="#00E5FF" />
                </div>
                <div>
                  <h3 className="insert-image-title">Upload Project Asset</h3>
                  <p className="insert-image-subtitle">
                    Add visual references or documents to your persistent project vault
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="insert-image-close-btn"
                onClick={() => setIsUploadModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="insert-image-body">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              {!uploadPreviewUrl ? (
                <div
                  className={`insert-image-dropzone ${isDragOver ? 'drag-active' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragOver(false);
                    if (e.dataTransfer.files?.[0]) processUploadFile(e.dataTransfer.files[0]);
                  }}
                >
                  <Upload size={32} color="#00E5FF" />
                  <span className="dropzone-primary-text">Choose file or drag & drop</span>
                  <span className="dropzone-sub-text">PNG, JPG, WebP up to 25MB</span>
                </div>
              ) : (
                <div className="insert-image-preview-card">
                  <div className="preview-image-container">
                    <img src={uploadPreviewUrl} alt="Preview" className="preview-img" />
                    <button
                      type="button"
                      className="preview-change-btn"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Change File
                    </button>
                  </div>
                </div>
              )}

              <div className="form-group" style={{ marginTop: 12 }}>
                <label className="form-label">Category Destination</label>
                <select
                  className="neu-select-field"
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                >
                  <option value="Scene References">Scene References</option>
                  <option value="Character References">Character References</option>
                  <option value="Location References">Location References</option>
                  <option value="Storyboard Images">Storyboard Images</option>
                  <option value="Other Images">Other Images</option>
                  <option value="Media">Media</option>
                  <option value="Documents">Documents</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Title / Caption</label>
                <input
                  type="text"
                  className="neu-input-field"
                  placeholder="e.g. Abandoned Chamber Interior"
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Notes / Description</label>
                <input
                  type="text"
                  className="neu-input-field"
                  placeholder="e.g. High-tech lighting with cyan accent"
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                />
              </div>

              <div className="insert-image-footer" style={{ margin: '16px -24px -20px -24px' }}>
                <button
                  type="button"
                  className="neu-glass-btn"
                  onClick={() => setIsUploadModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="neu-glass-btn neu-glass-btn-primary"
                  disabled={(!selectedUploadFile && !uploadPreviewUrl) || isUploading}
                >
                  {isUploading ? (
                    <>
                      <Loader2 size={15} className="spin-animation" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check size={15} />
                      <span>Upload File</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULL PREVIEW MODAL */}
      {previewFile && (
        <div
          className="image-full-preview-backdrop"
          onClick={() => setPreviewFile(null)}
        >
          <div className="image-full-preview-container" onClick={(e) => e.stopPropagation()}>
            <div className="preview-top-bar">
              <span className="preview-title">
                {previewFile.caption || previewFile.originalName}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="neu-glass-btn neu-glass-btn-primary"
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  onClick={() => {
                    handleInsertIntoScreenplay(previewFile);
                  }}
                >
                  <Sparkles size={13} />
                  <span>Insert in Script</span>
                </button>
                <button
                  type="button"
                  className="preview-close-btn"
                  onClick={() => setPreviewFile(null)}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="preview-image-scroll">
              <img
                src={resolveImageUrl(previewFile.url)}
                alt={previewFile.originalName}
                className="full-view-img"
              />
            </div>

            <div className="preview-bottom-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>Category:</strong> {previewFile.category || 'Reference'}
                {previewFile.description && (
                  <span style={{ marginLeft: 16 }}>Note: {previewFile.description}</span>
                )}
              </div>
              <span>{(previewFile.fileSize / 1024).toFixed(0)} KB</span>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            background: 'rgba(5, 12, 24, 0.95)',
            border: '1px solid rgba(0, 229, 255, 0.4)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6), 0 0 16px rgba(0, 229, 255, 0.3)',
            borderRadius: '12px',
            padding: '12px 18px',
            color: '#F8FAFC',
            fontSize: '0.85rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 999999
          }}
        >
          <Sparkles size={16} color="#00E5FF" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
