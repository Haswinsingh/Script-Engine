import React, { useState, useEffect, useRef } from 'react';
import {
  Upload,
  FolderOpen,
  Image as ImageIcon,
  ImagePlus,
  Clipboard,
  X,
  Check,
  Loader2,
  Sparkles,
  MoveDown,
  Info
} from 'lucide-react';
import { uploadProjectFile, getProjectFiles, resolveImageUrl } from '../../services/fileService';

const IMAGE_CATEGORIES = [
  'Scene References',
  'Character References',
  'Location References',
  'Storyboard Images',
  'Other Images'
];

export const ImageInsertModal = ({
  isOpen,
  onClose,
  projectId,
  onInsertImage
}) => {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'files' | 'clipboard'
  const [selectedCategory, setSelectedCategory] = useState('Scene References');
  const [caption, setCaption] = useState('');
  const [description, setDescription] = useState('');
  const [alignment, setAlignment] = useState('center'); // 'left' | 'center' | 'right'
  const [width, setWidth] = useState(70);

  // Upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Project files state
  const [projectFiles, setProjectFiles] = useState([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [filterCategory, setFilterCategory] = useState('All');
  const [selectedExistingFile, setSelectedExistingFile] = useState(null);

  const fileInputRef = useRef(null);
  const clipboardAreaRef = useRef(null);

  // Load project files when switching to "files" tab or opening modal
  useEffect(() => {
    if (isOpen && activeTab === 'files' && projectId) {
      loadFiles();
    }
  }, [isOpen, activeTab, projectId]);

  const loadFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const files = await getProjectFiles(projectId, {
        category: filterCategory === 'All' ? undefined : filterCategory
      });
      setProjectFiles(files);
    } catch (err) {
      console.warn('Failed to load project files:', err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'files' && projectId) {
      loadFiles();
    }
  }, [filterCategory]);

  // Reset state when opening/closing
  useEffect(() => {
    if (isOpen) {
      setErrorMessage('');
      setSelectedFile(null);
      setPreviewUrl('');
      setSelectedExistingFile(null);
      setCaption('');
      setDescription('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle file selection from local disk
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processLocalFile(file);
  };

  const processLocalFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (PNG, JPG, WebP, GIF)');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage('File size exceeds the 25MB limit.');
      return;
    }

    setErrorMessage('');
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target.result);
      if (!caption) {
        // Auto-fill caption from original filename
        const cleanName = file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[-_]/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
        setCaption(cleanName);
      }
    };
    reader.readAsDataURL(file);
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processLocalFile(e.dataTransfer.files[0]);
    }
  };

  // Clipboard paste handler
  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          processLocalFile(file);
          setActiveTab('upload');
          break;
        }
      }
    }
  };

  const handleManualPasteClick = async () => {
    try {
      if (navigator.clipboard?.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          for (const type of item.types) {
            if (type.startsWith('image/')) {
              const blob = await item.getType(type);
              const file = new File([blob], `pasted_image_${Date.now()}.${type.split('/')[1] || 'png'}`, { type });
              processLocalFile(file);
              setActiveTab('upload');
              return;
            }
          }
        }
        setErrorMessage('No image found in clipboard. Press Ctrl+V directly to paste.');
      } else {
        setErrorMessage('Click inside the box and press Ctrl+V to paste your image.');
      }
    } catch (err) {
      setErrorMessage('Please click inside the box and press Ctrl+V to paste.');
    }
  };

  // Confirm and insert newly uploaded image
  const handleUploadAndInsert = async () => {
    if (!previewUrl && !selectedFile) {
      setErrorMessage('Please select or paste an image first.');
      return;
    }

    setIsUploading(true);
    setErrorMessage('');

    try {
      const uploadedFile = await uploadProjectFile(projectId, {
        file: selectedFile,
        data: previewUrl,
        originalName: selectedFile?.name || `reference_${Date.now()}.png`,
        mimeType: selectedFile?.type || 'image/png',
        category: selectedCategory,
        caption: caption.trim(),
        description: description.trim()
      });

      // Insert image block into screenplay
      onInsertImage({
        fileId: uploadedFile.fileId || uploadedFile._id,
        url: uploadedFile.url,
        caption: caption.trim() || uploadedFile.caption || '',
        description: description.trim() || uploadedFile.description || '',
        category: selectedCategory,
        alignment,
        width
      });

      onClose();
    } catch (err) {
      console.error('Failed to upload image:', err);
      // Fallback: If network upload fails, still allow temporary inserting with data URI so writer never loses content
      if (previewUrl) {
        onInsertImage({
          fileId: 'local_' + Date.now(),
          url: previewUrl,
          caption: caption.trim(),
          description: description.trim(),
          category: selectedCategory,
          alignment,
          width
        });
        onClose();
      } else {
        setErrorMessage(err.message || 'Failed to upload image. Please try again.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  // Confirm and insert existing image from Project Files
  const handleInsertExisting = () => {
    if (!selectedExistingFile) {
      setErrorMessage('Please select an image from the list.');
      return;
    }

    onInsertImage({
      fileId: selectedExistingFile.fileId || selectedExistingFile._id,
      url: selectedExistingFile.url,
      caption: caption.trim() || selectedExistingFile.caption || selectedExistingFile.originalName || '',
      description: description.trim() || selectedExistingFile.description || '',
      category: selectedExistingFile.category || selectedCategory,
      alignment,
      width
    });

    onClose();
  };

  return (
    <div
      className="insert-image-modal-backdrop"
      onClick={onClose}
      onPaste={handlePaste}
      tabIndex={0}
    >
      <div
        className="insert-image-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Insert Screenplay Reference Image"
      >
        {/* Modal Header */}
        <div className="insert-image-header">
          <div className="insert-image-title-group">
            <div className="insert-image-icon-badge">
              <ImagePlus size={18} color="#00E5FF" />
            </div>
            <div>
              <h3 className="insert-image-title">Insert Visual Reference</h3>
              <p className="insert-image-subtitle">
                Place scene, character, or location references directly between screenplay content
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="insert-image-close-btn"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="insert-image-tabs">
          <button
            type="button"
            className={`insert-image-tab ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            <Upload size={14} />
            <span>Upload from Computer</span>
          </button>

          <button
            type="button"
            className={`insert-image-tab ${activeTab === 'files' ? 'active' : ''}`}
            onClick={() => setActiveTab('files')}
          >
            <FolderOpen size={14} />
            <span>Project Files</span>
          </button>

          <button
            type="button"
            className={`insert-image-tab ${activeTab === 'clipboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('clipboard')}
          >
            <Clipboard size={14} />
            <span>Paste / Clipboard</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="insert-image-body">
          {errorMessage && (
            <div className="insert-image-error-notice">
              <Info size={14} />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* TAB 1: UPLOAD & DRAG/DROP */}
          {activeTab === 'upload' && (
            <div className="tab-upload-layout">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/gif,image/svg+xml"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              {!previewUrl ? (
                <div
                  className={`insert-image-dropzone ${isDragActive ? 'drag-active' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="dropzone-icon-pulse">
                    <Upload size={32} color="#00E5FF" />
                  </div>
                  <span className="dropzone-primary-text">
                    Choose an image or drag & drop here
                  </span>
                  <span className="dropzone-sub-text">
                    Supports high-resolution PNG, JPG, WebP up to 25MB
                  </span>
                  <button
                    type="button"
                    className="neu-glass-btn dropzone-browse-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    Browse Files
                  </button>
                </div>
              ) : (
                <div className="insert-image-preview-card">
                  <div className="preview-image-container">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="preview-img"
                    />
                    <button
                      type="button"
                      className="preview-change-btn"
                      onClick={() => fileInputRef.current?.click()}
                      title="Replace selected image"
                    >
                      Change Image
                    </button>
                  </div>

                  <div className="preview-meta-row">
                    <span className="preview-file-name">
                      {selectedFile ? selectedFile.name : 'Pasted Image'}
                    </span>
                    {selectedFile && (
                      <span className="preview-file-size">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Metadata Fields (Category, Caption, Notes) */}
              <div className="insert-image-fields-grid">
                <div className="form-group">
                  <label className="form-label">Reference Category</label>
                  <select
                    className="neu-select-field"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    {IMAGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Alignment on Screenplay Page</label>
                  <div className="alignment-button-group">
                    {['left', 'center', 'right'].map((align) => (
                      <button
                        key={align}
                        type="button"
                        className={`alignment-btn ${alignment === align ? 'active' : ''}`}
                        onClick={() => setAlignment(align)}
                      >
                        {align.charAt(0).toUpperCase() + align.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Image Caption (Optional)</label>
                  <input
                    type="text"
                    className="neu-input-field"
                    placeholder="e.g. Abandoned Quantum Lab - Wide Angle"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Descriptive Notes / Visual Tone</label>
                  <input
                    type="text"
                    className="neu-input-field"
                    placeholder="e.g. Low-key cinematic lighting, heavy atmospheric cyan mist"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CHOOSE FROM PROJECT FILES */}
          {activeTab === 'files' && (
            <div className="tab-project-files-layout">
              {/* Category Filter Pills */}
              <div className="files-category-filter-bar">
                {['All', ...IMAGE_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`category-filter-pill ${filterCategory === cat ? 'active' : ''}`}
                    onClick={() => setFilterCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {isLoadingFiles ? (
                <div className="files-loading-state">
                  <Loader2 size={24} className="spin-animation" color="#00E5FF" />
                  <span>Loading project images...</span>
                </div>
              ) : projectFiles.length === 0 ? (
                <div className="files-empty-state">
                  <FolderOpen size={36} color="rgba(255,255,255,0.2)" />
                  <p>No reference images found in this project yet.</p>
                  <button
                    type="button"
                    className="neu-glass-btn"
                    onClick={() => setActiveTab('upload')}
                  >
                    Upload an Image
                  </button>
                </div>
              ) : (
                <div className="project-files-grid">
                  {projectFiles.map((file) => {
                    const isSelected = selectedExistingFile?.fileId === file.fileId || selectedExistingFile?._id === file._id;
                    const displayUrl = resolveImageUrl(file.url);
                    return (
                      <div
                        key={file.fileId || file._id}
                        className={`project-file-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedExistingFile(file);
                          if (file.caption) setCaption(file.caption);
                          if (file.description) setDescription(file.description);
                        }}
                      >
                        <div className="file-card-thumb-wrapper">
                          <img
                            src={displayUrl}
                            alt={file.originalName}
                            className="file-card-thumb"
                            loading="lazy"
                          />
                          {isSelected && (
                            <div className="file-card-selected-check">
                              <Check size={14} color="#050B14" />
                            </div>
                          )}
                          <span className="file-card-category-badge">
                            {file.category || 'Reference'}
                          </span>
                        </div>
                        <div className="file-card-info">
                          <span className="file-card-name" title={file.originalName}>
                            {file.caption || file.originalName}
                          </span>
                          <span className="file-card-size">
                            {(file.fileSize / 1024).toFixed(0)} KB
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedExistingFile && (
                <div className="existing-file-meta-controls">
                  <div className="form-group">
                    <label className="form-label">Alignment</label>
                    <div className="alignment-button-group">
                      {['left', 'center', 'right'].map((align) => (
                        <button
                          key={align}
                          type="button"
                          className={`alignment-btn ${alignment === align ? 'active' : ''}`}
                          onClick={() => setAlignment(align)}
                        >
                          {align.charAt(0).toUpperCase() + align.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Screenplay Caption</label>
                    <input
                      type="text"
                      className="neu-input-field"
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Caption under image"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CLIPBOARD PASTE */}
          {activeTab === 'clipboard' && (
            <div
              ref={clipboardAreaRef}
              className="tab-clipboard-layout"
              onClick={handleManualPasteClick}
            >
              <div className="clipboard-paste-box">
                <Clipboard size={36} color="#00E5FF" />
                <h4 style={{ color: '#fff', margin: '8px 0' }}>Paste from Clipboard</h4>
                <p style={{ color: 'var(--text-muted, #94A3B8)', fontSize: '0.85rem' }}>
                  Copy an image from anywhere (or take a screenshot), click here, and press <strong>Ctrl + V</strong>.
                </p>
                <button
                  type="button"
                  className="neu-glass-btn"
                  style={{ marginTop: 12 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleManualPasteClick();
                  }}
                >
                  Read Clipboard
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="insert-image-footer">
          <button
            type="button"
            className="neu-glass-btn"
            onClick={onClose}
            disabled={isUploading}
          >
            Cancel
          </button>

          {activeTab === 'files' ? (
            <button
              type="button"
              className="neu-glass-btn neu-glass-btn-primary"
              onClick={handleInsertExisting}
              disabled={!selectedExistingFile}
            >
              <Check size={16} />
              <span>Insert Selected Image</span>
            </button>
          ) : (
            <button
              type="button"
              className="neu-glass-btn neu-glass-btn-primary"
              onClick={handleUploadAndInsert}
              disabled={(!previewUrl && !selectedFile) || isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 size={16} className="spin-animation" />
                  <span>Uploading & Storing in Files...</span>
                </>
              ) : (
                <>
                  <Check size={16} />
                  <span>Insert into Screenplay</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
