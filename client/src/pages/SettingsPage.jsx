import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from '../components/common/Navbar';
import { useAuth } from '../context/AuthContext';
import { useTheme, ACCENT_COLORS } from '../context/ThemeContext';
import {
  Palette,
  Sliders,
  Layout,
  Keyboard,
  Users,
  Shield,
  User,
  Bell,
  HardDrive,
  Globe,
  Cpu,
  Sun,
  Moon,
  Laptop,
  Check,
  Search,
  X,
  RotateCcw,
  Upload,
  Image as ImageIcon,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Lock,
  Key,
  Download,
  AlertCircle,
  CheckCircle2,
  FileText,
  Copy,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react';
import { api } from '../services/api';
import { PremiumSelect } from '../components/common/PremiumSelect';

const FONT_OPTIONS = [
  { value: 'Courier Prime', label: 'Courier Prime (Industry Standard)', description: 'Industry standard for screenplay production' },
  { value: 'Geist Mono', label: 'Geist Mono (Modern Cinematic)', description: 'Ultra-modern monospaced typography' },
  { value: 'Courier New', label: 'Courier New (Classic)', description: 'Traditional typewritten aesthetic' },
  { value: 'Consolas', label: 'Consolas (Clean Technical)', description: 'Crisp monospaced clarity' }
];

const TEMPLATE_OPTIONS = [
  { value: 'Feature Film (Standard Hollywood 90-120 Pages)', label: 'Feature Film (Standard Hollywood 90-120 Pages)', description: 'Three-act structure with industry margins' },
  { value: 'Television Pilot (1-Hour Drama)', label: 'Television Pilot (1-Hour Drama)', description: 'Five-act broadcast & streaming architecture' },
  { value: 'Half-Hour Comedy (Multi-cam & Single-cam)', label: 'Half-Hour Comedy (Multi-cam & Single-cam)', description: 'Double-spaced dialogue formatting' },
  { value: 'Short Film Production', label: 'Short Film Production', description: 'Compact fast-paced festival pacing' }
];

const EXPORT_OPTIONS = [
  { value: 'PDF (Vector Industry Standard)', label: 'PDF (Vector Industry Standard)', description: 'Vector typography with industry headers' },
  { value: 'Final Draft (.fdx)', label: 'Final Draft (.fdx)', description: 'Industry standard script interchange format' },
  { value: 'Fountain (.fountain)', label: 'Fountain (.fountain)', description: 'Plain-text syntax for screenwriters' },
  { value: 'Plain Text (.txt)', label: 'Plain Text (.txt)', description: 'Raw unformatted dialogue & sluglines' }
];

const LANGUAGE_OPTIONS = [
  { value: 'English (US)', label: 'English (US)', badge: 'EN-US' },
  { value: 'English (UK)', label: 'English (UK)', badge: 'EN-GB' },
  { value: 'Español', label: 'Español', badge: 'ES' },
  { value: 'Français', label: 'Français', badge: 'FR' },
  { value: 'Deutsch', label: 'Deutsch', badge: 'DE' },
  { value: '日本語', label: '日本語', badge: 'JA' }
];

const STANDARD_OPTIONS = [
  { value: 'US Hollywood Standard (Letter 8.5" x 11")', label: 'US Hollywood Standard (Letter 8.5" x 11")', description: 'Standard 3-hole punch letter dimensions' },
  { value: 'UK BBC Standard (A4 Paper)', label: 'UK BBC Standard (A4 Paper)', description: 'British broadcasting specification on A4' },
  { value: 'Continental European Format', label: 'Continental European Format', description: 'European screenplay margin standard' }
];

const THEME_OPTIONS = [
  {
    id: 'light',
    name: 'Light',
    icon: Sun,
    badge: '☀️',
    label: 'Clean & Bright',
    description: 'Clean and bright interface for maximum readability.',
    previewType: 'light'
  },
  {
    id: 'dark',
    name: 'Dark',
    icon: Moon,
    badge: '🌙',
    label: 'Midnight Dark',
    description: 'Reduce eye strain with a modern dark interface.',
    previewType: 'dark'
  },
  {
    id: 'system',
    name: 'System Default',
    icon: Laptop,
    badge: '💻',
    label: 'Auto Detect',
    description: "Automatically matches your device's system theme.",
    previewType: 'system'
  }
];

const SETTINGS_SECTIONS = [
  { id: 'appearance', label: 'Appearance & Theme', icon: Palette, category: 'settings' },
  { id: 'editor', label: 'Editor Preferences', icon: Sliders, category: 'settings' },
  { id: 'workspace', label: 'Workspace', icon: Layout, category: 'settings' },
  { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard, category: 'settings' },
  { id: 'collaboration', label: 'Collaboration', icon: Users, category: 'settings' },
  { id: 'security', label: 'Security', icon: Shield, category: 'settings' },
  { id: 'account', label: 'Account', icon: User, category: 'settings' },

  { id: 'notifications', label: 'Notifications', icon: Bell, category: 'user' },
  { id: 'storage', label: 'Storage', icon: HardDrive, category: 'user' },
  { id: 'language', label: 'Language & Region', icon: Globe, category: 'user' },
  { id: 'advanced', label: 'Advanced', icon: Cpu, category: 'user' }
];

export const SettingsPage = () => {
  const { user } = useAuth();
  const {
    theme,
    setTheme,
    resolvedTheme,
    accentColor,
    setAccentColor,
    activeAccentObj,
    bgStyle,
    setBgStyle,
    customBgImage,
    setCustomBgImage,
    roundedCorners,
    setRoundedCorners,
    animationsEnabled,
    setAnimationsEnabled,
    compactSidebar,
    setCompactSidebar,
    interfaceDensity,
    setInterfaceDensity,
    fontScale,
    setFontScale,
    resetToDefaults
  } = useTheme();

  // Navigation & Search State
  const [activeSection, setActiveSection] = useState('appearance');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  // Appearance specific states
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetSuccessNotice, setResetSuccessNotice] = useState(false);
  const fileInputRef = useRef(null);
  const [bgUploadError, setBgUploadError] = useState('');

  // Editor Preferences State (Persisted)
  const [editorFontFamily, setEditorFontFamily] = useState(() => localStorage.getItem('se_pref_editor_font') || 'Courier Prime');
  const [editorFontSize, setEditorFontSize] = useState(() => Number(localStorage.getItem('se_pref_editor_size')) || 14);
  const [editorLineHeight, setEditorLineHeight] = useState(() => localStorage.getItem('se_pref_line_height') || '1.15');
  const [autosave, setAutosave] = useState(() => localStorage.getItem('se_pref_autosave') !== 'false');
  const [typewriterMode, setTypewriterMode] = useState(() => localStorage.getItem('se_pref_typewriter') === 'true');
  const [autoCapitalize, setAutoCapitalize] = useState(() => localStorage.getItem('se_pref_capitalize') !== 'false');
  const [spellcheck, setSpellcheck] = useState(() => localStorage.getItem('se_pref_spellcheck') !== 'false');
  const [sceneNumbers, setSceneNumbers] = useState(() => localStorage.getItem('se_pref_scene_num') !== 'false');

  // Workspace & Localization Preferences (Persisted)
  const [projectTemplate, setProjectTemplate] = useState(() => localStorage.getItem('se_pref_template') || 'Feature Film (Standard Hollywood 90-120 Pages)');
  const [exportFormat, setExportFormat] = useState(() => localStorage.getItem('se_pref_export_format') || 'PDF (Vector Industry Standard)');
  const [interfaceLanguage, setInterfaceLanguage] = useState(() => localStorage.getItem('se_pref_language') || 'English (US)');
  const [industryStandard, setIndustryStandard] = useState(() => localStorage.getItem('se_pref_standard') || 'US Hollywood Standard (Letter 8.5" x 11")');

  // Security State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState({ text: '', type: '' });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(() => localStorage.getItem('se_pref_2fa') === 'true');

  // Shortcuts search
  const [shortcutFilter, setShortcutFilter] = useState('');

  // API Key Generator State
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('se_api_key') || 'se_live_89f72c1a0e8d4b3c7a1f5e29');
  const [copiedKey, setCopiedKey] = useState(false);
  const [aiTemperature, setAiTemperature] = useState(() => Number(localStorage.getItem('se_ai_temp')) || 0.6);

  // Global Ctrl+K shortcut listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchInputRef.current) {
          searchInputRef.current.focus();
          searchInputRef.current.select();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle custom image upload with size & type validation
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    setBgUploadError('');
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setBgUploadError('Invalid file type. Please upload a PNG, JPG, or WebP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setBgUploadError('Image size exceeds 5MB limit. Please choose a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (typeof dataUrl === 'string') {
        setCustomBgImage(dataUrl);
        setBgStyle('image', dataUrl);
      }
    };
    reader.onerror = () => {
      setBgUploadError('Failed to read image file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  // Handle Password Update API
  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setPasswordMsg({ text: '', type: '' });

    if (!currentPassword) {
      setPasswordMsg({ text: 'Please enter your current password', type: 'error' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMsg({ text: 'New password must be at least 6 characters', type: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ text: 'New passwords do not match', type: 'error' });
      return;
    }

    setPasswordLoading(true);
    try {
      await api.put('/users/password', { currentPassword, newPassword });
      setPasswordMsg({ text: 'Password successfully updated!', type: 'success' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordMsg({ text: err.message || 'Password update failed. Please check your credentials.', type: 'error' });
    } finally {
      setPasswordLoading(false);
    }
  };

  // Handle Reset to Defaults with feedback
  const handleExecuteReset = () => {
    resetToDefaults();
    setShowResetConfirm(false);
    setResetSuccessNotice(true);
    setTimeout(() => setResetSuccessNotice(false), 3500);
  };

  // Filter settings navigation items based on search query
  const filteredNavItems = SETTINGS_SECTIONS.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="studio-app-root">
      <Navbar />

      <div className="studio-settings-layout">
        {/* =========================================================
            LEFT SETTINGS SIDEBAR
            ========================================================= */}
        <aside className={`settings-sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
          <div>
            {/* Studio Brand Header */}
            <div className="settings-sidebar-brand">
              <div className="settings-brand-info">
                <img
                  src="/script-engine-logo.png"
                  alt="Script Engine"
                  className="settings-brand-logo"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
                {!isSidebarCollapsed && (
                  <div className="settings-brand-titles">
                    <span className="settings-brand-title">Script Engine</span>
                    <span className="settings-brand-subtitle">Creative Workspace</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="neu-glass-btn"
                style={{
                  padding: '6px 8px',
                  borderRadius: '10px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
                title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                aria-label={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              >
                {isSidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              </button>
            </div>

            {/* Settings Navigation Group */}
            <div style={{ marginTop: '14px' }}>
              {!isSidebarCollapsed && (
                <div className="settings-nav-section-title">Settings</div>
              )}
              {filteredNavItems
                .filter((item) => item.category === 'settings')
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSection(item.id)}
                      className={`settings-nav-item ${isActive ? 'active' : ''}`}
                      title={item.label}
                    >
                      <Icon size={17} className="icon" />
                      {!isSidebarCollapsed && <span className="label">{item.label}</span>}
                    </button>
                  );
                })}
            </div>

            {/* User Navigation Group */}
            <div style={{ marginTop: '16px' }}>
              {!isSidebarCollapsed && (
                <div className="settings-nav-section-title">Preferences</div>
              )}
              {filteredNavItems
                .filter((item) => item.category === 'user')
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSection(item.id)}
                      className={`settings-nav-item ${isActive ? 'active' : ''}`}
                      title={item.label}
                    >
                      <Icon size={17} className="icon" />
                      {!isSidebarCollapsed && <span className="label">{item.label}</span>}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Bottom Sidebar Status Badge */}
          {!isSidebarCollapsed && (
            <div
              style={{
                padding: '16px 18px',
                borderTop: '1px solid var(--border-subtle)',
                fontSize: '0.75rem',
                color: 'var(--text-dim)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <span>v2.5 Production</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  color: 'var(--color-cyan)',
                  fontWeight: 600
                }}
              >
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-cyan)',
                    boxShadow: '0 0 6px var(--color-cyan)'
                  }}
                />
                Online
              </span>
            </div>
          )}
        </aside>

        {/* =========================================================
            MAIN SETTINGS WORKSPACE
            ========================================================= */}
        <main className="settings-main-workspace">
          {/* Header Bar */}
          <div className="settings-main-header">
            <div className="settings-header-left">
              <h1 className="settings-page-title">Studio Settings</h1>
              <p className="settings-page-subtitle">
                Customize your workspace, appearance, editor preferences, and account security.
              </p>
            </div>

            {/* Search Input aligned to upper-right */}
            <div className="settings-search-box">
              <Search size={16} color="var(--text-dim)" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search settings..."
                className="settings-search-input"
                aria-label="Search studio settings"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', padding: 0 }}
                >
                  <X size={14} />
                </button>
              ) : (
                <span className="settings-search-kbd">Ctrl K</span>
              )}
            </div>
          </div>

          {/* Reset Success Banner */}
          {resetSuccessNotice && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '14px 18px',
                borderRadius: '12px',
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                color: '#10B981',
                fontSize: '0.88rem',
                fontWeight: 600,
                marginBottom: '24px'
              }}
            >
              <CheckCircle2 size={18} />
              <span>Studio appearance and preferences successfully reset to system defaults!</span>
            </div>
          )}

          {/* =========================================================
              SECTION 1: APPEARANCE & THEME
              ========================================================= */}
          {activeSection === 'appearance' && (
            <div>
              {/* Primary Card: Appearance & Theme */}
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-title-group">
                    <div className="settings-card-icon-pill">
                      <Palette size={20} />
                    </div>
                    <div>
                      <h2 className="settings-card-title">Appearance & Theme</h2>
                      <p className="settings-card-desc">
                        Choose your interface style and personalize the look and feel of your studio.
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '5px 12px',
                        borderRadius: '9999px',
                        backgroundColor: 'rgba(0, 229, 255, 0.12)',
                        color: 'var(--color-cyan)',
                        border: '1px solid rgba(0, 229, 255, 0.25)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em'
                      }}
                    >
                      Active: {theme === 'system' ? `System (${resolvedTheme})` : theme.toUpperCase()}
                    </span>

                    <button
                      type="button"
                      onClick={() => setShowResetConfirm(true)}
                      className="neu-glass-btn"
                      style={{
                        padding: '6px 14px',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        borderRadius: '10px',
                        cursor: 'pointer'
                      }}
                      title="Reset all settings to default values"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                {/* Theme Mode 3 Selectable Cards + Live Interactive Preview Panel */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px', marginBottom: '30px' }}>
                  {/* Left Column: 3 Theme Cards */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '2px' }}>
                      Theme Mode
                    </div>

                    {THEME_OPTIONS.map((opt) => {
                      const isSelected = theme === opt.id;
                      const Icon = opt.icon;
                      return (
                        <div
                          key={opt.id}
                          onClick={() => setTheme(opt.id)}
                          onKeyDown={(e) => {
                            if (e.key === ' ' || e.key === 'Enter') {
                              e.preventDefault();
                              setTheme(opt.id);
                            }
                          }}
                          tabIndex={0}
                          role="radio"
                          aria-checked={isSelected}
                          className={`neu-theme-card ${isSelected ? 'active' : ''}`}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div
                              style={{
                                width: '38px',
                                height: '38px',
                                borderRadius: '12px',
                                background: isSelected ? 'linear-gradient(135deg, var(--color-cyan) 0%, #2196FF 100%)' : 'var(--neu-inset-bg)',
                                color: isSelected ? '#05060A' : 'var(--text-main)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: isSelected ? '0 0 14px var(--color-cyan-glow), inset 0 1px 1px rgba(255,255,255,0.6)' : 'var(--neu-inset-shadow)',
                                transition: 'all 200ms ease'
                              }}
                            >
                              <Icon size={18} />
                            </div>
                            <div>
                              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)' }}>
                                {opt.name}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                {opt.description}
                              </div>
                            </div>
                          </div>

                          <div
                            style={{
                              width: '22px',
                              height: '22px',
                              borderRadius: '50%',
                              border: isSelected ? '2px solid var(--color-cyan)' : '2px solid var(--border-subtle)',
                              backgroundColor: isSelected ? 'var(--color-cyan)' : 'var(--neu-inset-bg)',
                              boxShadow: isSelected ? '0 0 10px var(--color-cyan-glow)' : 'var(--neu-inset-shadow)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              marginLeft: '12px',
                              transition: 'all 200ms ease'
                            }}
                          >
                            {isSelected && <Check size={12} color="#05060A" strokeWidth={3} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Column: Live Simulated Theme & Accent Preview */}
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Sparkles size={15} color="var(--color-cyan)" />
                      <span>Live Studio Workspace Preview</span>
                    </div>

                    <div
                      style={{
                        flex: 1,
                        borderRadius: '18px',
                        border: 'var(--glass-border)',
                        background: 'var(--glass-bg)',
                        backdropFilter: 'var(--glass-backdrop-blur)',
                        WebkitBackdropFilter: 'var(--glass-backdrop-blur)',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: 'var(--glass-shadow)',
                        minHeight: '220px'
                      }}
                    >
                      {/* Mini Window Top Chrome */}
                      <div
                        style={{
                          height: '32px',
                          background: 'var(--bg-card)',
                          borderBottom: '1px solid var(--border-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0 12px'
                        }}
                      >
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EF4444' }} />
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#F59E0B' }} />
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', marginLeft: '8px' }}>
                            SCRIPT ENGINE STUDIO
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '6px',
                            background: 'var(--color-cyan)',
                            color: '#05060A'
                          }}
                        >
                          DRAFT 3
                        </div>
                      </div>

                      {/* Mini Window Content Area */}
                      <div style={{ display: 'flex', flex: 1, minHeight: '180px' }}>
                        {/* Mini Sidebar */}
                        <div
                          style={{
                            width: '32%',
                            background: 'var(--bg-card)',
                            borderRight: '1px solid var(--border-subtle)',
                            padding: '12px 10px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px'
                          }}
                        >
                          <div style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--text-dim)', letterSpacing: '0.06em' }}>
                            SCENES
                          </div>
                          <div
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              padding: '5px 8px',
                              borderRadius: '6px',
                              background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.15) 0%, transparent 100%)',
                              color: 'var(--color-cyan)',
                              borderLeft: '2px solid var(--color-cyan)'
                            }}
                          >
                            1. INT. PENTHOUSE
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', padding: '4px 8px' }}>
                            2. EXT. ALLEYWAY
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', padding: '4px 8px' }}>
                            3. BEAT SHEET
                          </div>
                        </div>

                        {/* Mini Editor View */}
                        <div style={{ flex: 1, padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', background: 'var(--bg-page)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '0.02em' }}>
                            INT. CREATIVE STUDIO - NIGHT
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                            A high-contrast cinematic terminal reflects against the glass. The story unfolds in real-time.
                          </div>
                          <div
                            style={{
                              textAlign: 'center',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              color: 'var(--color-cyan)',
                              marginTop: '4px'
                            }}
                          >
                            ALEX
                          </div>
                          <div
                            style={{
                              textAlign: 'center',
                              fontSize: '0.7rem',
                              color: 'var(--text-main)',
                              maxWidth: '180px',
                              margin: '0 auto',
                              lineHeight: 1.3
                            }}
                          >
                            "The engine is tuned. Every line hits with precision."
                          </div>

                          <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end' }}>
                            <div
                              style={{
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                padding: '4px 10px',
                                borderRadius: '6px',
                                background: 'linear-gradient(135deg, var(--color-cyan) 0%, #2196FF 100%)',
                                color: '#05060A',
                                boxShadow: '0 2px 6px var(--color-cyan-glow)'
                              }}
                            >
                              AI Polish
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* =========================================================
                    SECTION 2: ACCENT COLOR SELECTOR
                    ========================================================= */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '22px', marginBottom: '24px' }}>
                  <div style={{ marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                      Accent Color
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                      Choose your primary accent for active states, focus halos, interactive buttons, and badges.
                    </p>
                  </div>

                  <div className="accent-swatches-grid">
                    {ACCENT_COLORS.map((accent) => {
                      const isSelected = accentColor === accent.id;
                      return (
                        <button
                          key={accent.id}
                          type="button"
                          onClick={() => setAccentColor(accent.id)}
                          className={`accent-swatch-btn ${isSelected ? 'active' : ''}`}
                          style={{
                            background: accent.hex,
                            boxShadow: isSelected ? `0 0 16px ${accent.glow}` : '0 2px 6px rgba(0,0,0,0.2)'
                          }}
                          title={accent.name}
                          aria-label={`Select ${accent.name} accent color`}
                        >
                          {isSelected && <Check size={18} color="#FFFFFF" strokeWidth={3} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* =========================================================
                    SECTION 3: BACKGROUND STYLE SELECTOR
                    ========================================================= */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '22px', marginBottom: '24px' }}>
                  <div style={{ marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                      Background Style
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                      Select the background aesthetic for the global creative workspace.
                    </p>
                  </div>

                  <div className="bg-style-grid">
                    {/* Option 1: Default Solid */}
                    <div
                      className={`bg-style-card ${bgStyle === 'default' ? 'active' : ''}`}
                      onClick={() => setBgStyle('default')}
                    >
                      <div style={{ height: '54px', borderRadius: '8px', background: 'var(--bg-page)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-dim)' }}>Solid Obsidian</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>Default</span>
                        {bgStyle === 'default' && <Check size={16} color="var(--color-cyan)" />}
                      </div>
                    </div>

                    {/* Option 2: Ambient Radial Gradient */}
                    <div
                      className={`bg-style-card ${bgStyle === 'gradient' ? 'active' : ''}`}
                      onClick={() => setBgStyle('gradient')}
                    >
                      <div style={{ height: '54px', borderRadius: '8px', background: 'radial-gradient(circle, rgba(0, 229, 255, 0.25) 0%, rgba(124, 58, 237, 0.15) 50%, #05060A 100%)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Sparkles size={16} color="var(--color-cyan)" />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>Gradient Glow</span>
                        {bgStyle === 'gradient' && <Check size={16} color="var(--color-cyan)" />}
                      </div>
                    </div>

                    {/* Option 3: Custom Image with safe upload */}
                    <div
                      className={`bg-style-card ${bgStyle === 'image' ? 'active' : ''}`}
                      onClick={() => {
                        if (!customBgImage && fileInputRef.current) {
                          fileInputRef.current.click();
                        } else {
                          setBgStyle('image');
                        }
                      }}
                    >
                      <div
                        style={{
                          height: '54px',
                          borderRadius: '8px',
                          backgroundImage: customBgImage ? `url(${customBgImage})` : 'none',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          backgroundColor: 'var(--bg-card-hover)',
                          border: '1px solid var(--border-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {!customBgImage ? <Upload size={16} color="var(--text-dim)" /> : <ImageIcon size={16} color="#FFFFFF" />}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>Custom Image</span>
                        {bgStyle === 'image' && <Check size={16} color="var(--color-cyan)" />}
                      </div>
                    </div>
                  </div>

                  {/* Hidden File Input for Image upload */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    style={{ display: 'none' }}
                    onChange={handleImageUpload}
                  />

                  {bgUploadError && (
                    <div style={{ color: '#F43F5E', fontSize: '0.8rem', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <AlertCircle size={14} />
                      <span>{bgUploadError}</span>
                    </div>
                  )}

                  {bgStyle === 'image' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '14px' }}>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="neu-glass-btn"
                        style={{ fontSize: '0.8rem', padding: '8px 16px', borderRadius: '10px' }}
                      >
                        <Upload size={14} />
                        <span>Upload New Image</span>
                      </button>

                      {customBgImage && (
                        <button
                          type="button"
                          onClick={() => {
                            setCustomBgImage('');
                            setBgStyle('default');
                          }}
                          className="neu-glass-btn"
                          style={{ fontSize: '0.8rem', padding: '8px 16px', borderRadius: '10px', color: '#F43F5E' }}
                        >
                          <Trash2 size={14} />
                          <span>Remove Image</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* =========================================================
                    SECTION 4: INTERFACE OPTIONS (Functional Switches)
                    ========================================================= */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '22px', marginBottom: '24px' }}>
                  <div style={{ marginBottom: '14px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                      Interface Options
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                      Fine-tune UI component geometry, layout dynamics, and micro-animations.
                    </p>
                  </div>

                  <div>
                    {/* Toggle 1: Rounded Corners */}
                    <div className="interface-option-row">
                      <div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                          Use rounded corners
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Applies polished 14px–22px rounded contours to cards, inputs, buttons, and dialogues.
                        </div>
                      </div>

                      <div
                        className={`toggle-switch-wrapper ${roundedCorners ? 'checked' : ''}`}
                        onClick={() => setRoundedCorners(!roundedCorners)}
                        role="switch"
                        aria-checked={roundedCorners}
                        tabIndex={0}
                      >
                        <span className="toggle-switch-thumb" />
                      </div>
                    </div>

                    {/* Toggle 2: Enable Animations */}
                    <div className="interface-option-row">
                      <div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                          Enable animations
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Enables smooth transitions and micro-interactions. Turn off to honor reduced-motion preferences.
                        </div>
                      </div>

                      <div
                        className={`toggle-switch-wrapper ${animationsEnabled ? 'checked' : ''}`}
                        onClick={() => setAnimationsEnabled(!animationsEnabled)}
                        role="switch"
                        aria-checked={animationsEnabled}
                        tabIndex={0}
                      >
                        <span className="toggle-switch-thumb" />
                      </div>
                    </div>

                    {/* Toggle 3: Compact Sidebar */}
                    <div className="interface-option-row">
                      <div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                          Compact global sidebar
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Switches the primary application sidebar between compact icon strip and expanded labels.
                        </div>
                      </div>

                      <div
                        className={`toggle-switch-wrapper ${compactSidebar ? 'checked' : ''}`}
                        onClick={() => setCompactSidebar(!compactSidebar)}
                        role="switch"
                        aria-checked={compactSidebar}
                        tabIndex={0}
                      >
                        <span className="toggle-switch-thumb" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* =========================================================
                    SECTION 5: INTERFACE DENSITY
                    ========================================================= */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '22px', marginBottom: '24px' }}>
                  <div style={{ marginBottom: '14px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                      Interface Density
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                      Adjust padding, margins, and component heights across workspaces and editor panes.
                    </p>
                  </div>

                  <div className="density-grid">
                    {[
                      { id: 'compact', label: 'Compact', desc: 'Maximum information density for power users' },
                      { id: 'default', label: 'Default', desc: 'Standard balanced spacing and typography' },
                      { id: 'comfortable', label: 'Comfortable', desc: 'Relaxed breathing room and generous padding' }
                    ].map((d) => {
                      const isSelected = interfaceDensity === d.id;
                      return (
                        <div
                          key={d.id}
                          className={`density-card ${isSelected ? 'active' : ''}`}
                          onClick={() => setInterfaceDensity(d.id)}
                        >
                          <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                            {d.label}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {d.desc}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* =========================================================
                    SECTION 6: FONT SCALE
                    ========================================================= */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '22px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                        Font Scale
                      </h3>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                        Adjust global interface typography scaling across the entire application.
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          padding: '4px 12px',
                          borderRadius: '8px',
                          background: 'var(--neu-raised-bg)',
                          color: 'var(--color-cyan)',
                          border: 'var(--glass-border)',
                          boxShadow: 'var(--neu-raised-shadow)'
                        }}
                      >
                        {fontScale}%
                      </span>

                      {fontScale !== 100 && (
                        <button
                          type="button"
                          onClick={() => setFontScale(100)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-dim)',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            textDecoration: 'underline'
                          }}
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600 }}>80%</span>
                    <input
                      type="range"
                      min="80"
                      max="120"
                      step="5"
                      value={fontScale}
                      onChange={(e) => setFontScale(Number(e.target.value))}
                      className="neu-slider"
                      style={{
                        flex: 1
                      }}
                    />
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 600 }}>120%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              SECTION 2: EDITOR PREFERENCES
              ========================================================= */}
          {activeSection === 'editor' && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title-group">
                  <div className="settings-card-icon-pill">
                    <Sliders size={20} />
                  </div>
                  <div>
                    <h2 className="settings-card-title">Screenplay Editor Preferences</h2>
                    <p className="settings-card-desc">
                      Configure font typography, typing dynamics, cloud autosaving, and script formatting rules.
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="form-group" style={{ maxWidth: '380px' }}>
                  <PremiumSelect
                    label="Screenplay Font Family"
                    value={editorFontFamily}
                    options={FONT_OPTIONS}
                    onChange={(val) => {
                      const selectedVal = typeof val === 'string' ? val : val.target.value;
                      setEditorFontFamily(selectedVal);
                      localStorage.setItem('se_pref_editor_font', selectedVal);
                    }}
                    accentColor="cyan"
                  />
                </div>

                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <label>Editor Font Size ({editorFontSize}pt)</label>
                  </div>
                  <input
                    type="range"
                    min="12"
                    max="18"
                    value={editorFontSize}
                    onChange={(e) => {
                      setEditorFontSize(Number(e.target.value));
                      localStorage.setItem('se_pref_editor_size', e.target.value);
                    }}
                    className="neu-slider"
                    style={{ maxWidth: '340px' }}
                  />
                </div>

                <div className="interface-option-row">
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      Real-time Cloud Autosave
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Debounced automatic saving to cloud MongoDB after every keystroke.
                    </div>
                  </div>
                  <div
                    className={`toggle-switch-wrapper ${autosave ? 'checked' : ''}`}
                    onClick={() => {
                      setAutosave(!autosave);
                      localStorage.setItem('se_pref_autosave', String(!autosave));
                    }}
                  >
                    <span className="toggle-switch-thumb" />
                  </div>
                </div>

                <div className="interface-option-row">
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      Typewriter Scrolling Mode
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Keeps the current editing line pinned vertically in the center of the viewport.
                    </div>
                  </div>
                  <div
                    className={`toggle-switch-wrapper ${typewriterMode ? 'checked' : ''}`}
                    onClick={() => {
                      setTypewriterMode(!typewriterMode);
                      localStorage.setItem('se_pref_typewriter', String(!typewriterMode));
                    }}
                  >
                    <span className="toggle-switch-thumb" />
                  </div>
                </div>

                <div className="interface-option-row">
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      Auto-Capitalize Character Names
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Automatically converts character headings into uppercase as you type.
                    </div>
                  </div>
                  <div
                    className={`toggle-switch-wrapper ${autoCapitalize ? 'checked' : ''}`}
                    onClick={() => {
                      setAutoCapitalize(!autoCapitalize);
                      localStorage.setItem('se_pref_capitalize', String(!autoCapitalize));
                    }}
                  >
                    <span className="toggle-switch-thumb" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              SECTION 3: WORKSPACE SETTINGS
              ========================================================= */}
          {activeSection === 'workspace' && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title-group">
                  <div className="settings-card-icon-pill">
                    <Layout size={20} />
                  </div>
                  <div>
                    <h2 className="settings-card-title">Workspace Configuration</h2>
                    <p className="settings-card-desc">
                      Default project templates, export settings, and cloud backup frequencies.
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="form-group" style={{ maxWidth: '440px' }}>
                  <PremiumSelect
                    label="Default Project Template"
                    value={projectTemplate}
                    options={TEMPLATE_OPTIONS}
                    onChange={(val) => {
                      const selectedVal = typeof val === 'string' ? val : val.target.value;
                      setProjectTemplate(selectedVal);
                      localStorage.setItem('se_pref_template', selectedVal);
                    }}
                    accentColor="cyan"
                  />
                </div>

                <div className="form-group" style={{ maxWidth: '440px' }}>
                  <PremiumSelect
                    label="Default Script Export Format"
                    value={exportFormat}
                    options={EXPORT_OPTIONS}
                    onChange={(val) => {
                      const selectedVal = typeof val === 'string' ? val : val.target.value;
                      setExportFormat(selectedVal);
                      localStorage.setItem('se_pref_export_format', selectedVal);
                    }}
                    accentColor="cyan"
                  />
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              SECTION 4: KEYBOARD SHORTCUTS
              ========================================================= */}
          {activeSection === 'shortcuts' && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title-group">
                  <div className="settings-card-icon-pill">
                    <Keyboard size={20} />
                  </div>
                  <div>
                    <h2 className="settings-card-title">Screenplay Keyboard Shortcuts</h2>
                    <p className="settings-card-desc">
                      Fast keyboard navigation and element insertion standards.
                    </p>
                  </div>
                </div>

                <div style={{ position: 'relative', width: '220px' }}>
                  <input
                    type="text"
                    value={shortcutFilter}
                    onChange={(e) => setShortcutFilter(e.target.value)}
                    placeholder="Filter shortcuts..."
                    className="input-field"
                    style={{ padding: '8px 12px', fontSize: '0.82rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                {[
                  { key: 'Tab', desc: 'Toggle Character & Dialogue element' },
                  { key: 'Enter', desc: 'Insert logical next screenplay element' },
                  { key: 'Ctrl + 1', desc: 'Scene Heading (INT./EXT.)' },
                  { key: 'Ctrl + 2', desc: 'Action Description block' },
                  { key: 'Ctrl + 3', desc: 'Character Name heading' },
                  { key: 'Ctrl + 4', desc: 'Dialogue block' },
                  { key: 'Ctrl + 5', desc: 'Parenthetical (wryly)' },
                  { key: 'Ctrl + 6', desc: 'Transition (CUT TO:, FADE OUT)' },
                  { key: 'Ctrl + S', desc: 'Force cloud save immediately' },
                  { key: 'Ctrl + K', desc: 'Global search and jump' }
                ]
                  .filter((s) => s.desc.toLowerCase().includes(shortcutFilter.toLowerCase()) || s.key.toLowerCase().includes(shortcutFilter.toLowerCase()))
                  .map((s, idx) => (
                    <div
                      key={idx}
                      className="neu-glass-item"
                    >
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-main)', fontWeight: 500 }}>{s.desc}</span>
                      <kbd className="settings-search-kbd" style={{ color: 'var(--color-cyan)' }}>
                        {s.key}
                      </kbd>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* =========================================================
              SECTION 5: COLLABORATION
              ========================================================= */}
          {activeSection === 'collaboration' && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title-group">
                  <div className="settings-card-icon-pill">
                    <Users size={20} />
                  </div>
                  <div>
                    <h2 className="settings-card-title">Real-Time Collaboration</h2>
                    <p className="settings-card-desc">
                      Manage writer presence, cursor indicators, and script revision locking.
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="interface-option-row">
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      Show Live Writer Cursors
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Display named live colored cursors when team members edit simultaneously.
                    </div>
                  </div>
                  <div className="toggle-switch-wrapper checked">
                    <span className="toggle-switch-thumb" />
                  </div>
                </div>

                <div className="interface-option-row">
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      Auto-Lock Active Scene
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Prevents conflicting edits on a scene while you are currently typing.
                    </div>
                  </div>
                  <div className="toggle-switch-wrapper checked">
                    <span className="toggle-switch-thumb" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              SECTION 6: SECURITY & PASSWORD
              ========================================================= */}
          {activeSection === 'security' && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title-group">
                  <div className="settings-card-icon-pill">
                    <Shield size={20} />
                  </div>
                  <div>
                    <h2 className="settings-card-title">Account Security</h2>
                    <p className="settings-card-desc">
                      Update your account password, manage two-factor authentication, and monitor active sessions.
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handlePasswordUpdate} style={{ maxWidth: '440px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                    Change Password
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowPasswords(!showPasswords)}
                    className="neu-glass-btn"
                    style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                  >
                    {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{showPasswords ? 'Hide' : 'Show'}</span>
                  </button>
                </div>

                {passwordMsg.text && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: passwordMsg.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                      color: passwordMsg.type === 'success' ? '#10B981' : '#F43F5E',
                      fontSize: '0.85rem'
                    }}
                  >
                    {passwordMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    <span>{passwordMsg.text}</span>
                  </div>
                )}

                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="neu-glass-btn neu-glass-btn-primary"
                  style={{ marginTop: '10px', padding: '12px 20px', borderRadius: '12px' }}
                >
                  {passwordLoading ? 'Updating Password...' : 'Update Password'}
                </button>
              </form>

              {/* 2FA Card */}
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '22px', marginTop: '28px' }}>
                <div className="interface-option-row">
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Lock size={15} color="var(--color-cyan)" />
                      Two-Factor Authentication (2FA)
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Enhance account protection using authenticator TOTP apps (Google Authenticator, 1Password).
                    </div>
                  </div>
                  <div
                    className={`toggle-switch-wrapper ${twoFactorEnabled ? 'checked' : ''}`}
                    onClick={() => {
                      setTwoFactorEnabled(!twoFactorEnabled);
                      localStorage.setItem('se_pref_2fa', String(!twoFactorEnabled));
                    }}
                  >
                    <span className="toggle-switch-thumb" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              SECTION 7: ACCOUNT & PROFILE
              ========================================================= */}
          {activeSection === 'account' && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title-group">
                  <div className="settings-card-icon-pill">
                    <User size={20} />
                  </div>
                  <div>
                    <h2 className="settings-card-title">Account Profile</h2>
                    <p className="settings-card-desc">
                      Manage studio membership details and connected social authentication providers.
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--color-cyan) 0%, #7C3AED 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: '1.4rem',
                    boxShadow: '0 4px 16px var(--color-cyan-glow)'
                  }}
                >
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {user?.name || 'Studio Member'}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {user?.email || 'user@scriptengine.ai'}
                  </div>
                  <span
                    style={{
                      display: 'inline-block',
                      marginTop: '6px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: 'rgba(0, 229, 255, 0.12)',
                      color: 'var(--color-cyan)'
                    }}
                  >
                    Role: {user?.role || 'Creator & Writer'}
                  </span>
                </div>
              </div>

              {/* Connected Accounts */}
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '20px' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '14px' }}>
                  Connected Social Accounts
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '420px' }}>
                  <div className="neu-glass-item">
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>Google</span>
                    <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle2 size={14} /> Linked
                    </span>
                  </div>

                  <div className="neu-glass-item">
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>Facebook</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-cyan)', fontWeight: 700, cursor: 'pointer' }}>
                      Connect
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              SECTION 8: NOTIFICATIONS
              ========================================================= */}
          {activeSection === 'notifications' && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title-group">
                  <div className="settings-card-icon-pill">
                    <Bell size={20} />
                  </div>
                  <div>
                    <h2 className="settings-card-title">Studio Notifications</h2>
                    <p className="settings-card-desc">
                      Configure collaboration pings, script mentions, and audio feedback.
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="interface-option-row">
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      Email Project Share Notifications
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Receive email alerts whenever someone shares a screenplay or storyboard.
                    </div>
                  </div>
                  <div className="toggle-switch-wrapper checked">
                    <span className="toggle-switch-thumb" />
                  </div>
                </div>

                <div className="interface-option-row">
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      In-App Sound Effects
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Play subtle mechanical feedback sounds on save, autosave, and scene jumps.
                    </div>
                  </div>
                  <div className="toggle-switch-wrapper checked">
                    <span className="toggle-switch-thumb" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              SECTION 9: STORAGE & CACHE
              ========================================================= */}
          {activeSection === 'storage' && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title-group">
                  <div className="settings-card-icon-pill">
                    <HardDrive size={20} />
                  </div>
                  <div>
                    <h2 className="settings-card-title">Studio Storage & Offline Cache</h2>
                    <p className="settings-card-desc">
                      Review cloud project quota, screenplay revisions cache, and local IndexedDB usage.
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ maxWidth: '520px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600, marginBottom: '8px' }}>
                    <span style={{ color: 'var(--text-main)' }}>Cloud Storage Used</span>
                    <span style={{ color: 'var(--color-cyan)' }}>1.4 GB / 15.0 GB (9%)</span>
                  </div>
                  <div style={{ width: '100%', height: '10px', borderRadius: '9999px', background: 'var(--neu-inset-bg)', boxShadow: 'var(--neu-inset-shadow)', border: '1px solid var(--border-subtle)', overflow: 'hidden' }}>
                    <div style={{ width: '9.3%', height: '100%', background: 'linear-gradient(90deg, var(--color-cyan) 0%, #2196FF 100%)', borderRadius: '9999px', boxShadow: '0 0 10px var(--color-cyan-glow)' }} />
                  </div>
                </div>

                <div className="neu-glass-item">
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>Local Offline Cache</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Contains local snapshots and autosave buffers (14.2 MB)</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => alert('Local cache refreshed!')}
                    className="neu-glass-btn"
                    style={{ fontSize: '0.8rem', padding: '6px 14px' }}
                  >
                    Clear Cache
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              SECTION 10: LANGUAGE & REGION
              ========================================================= */}
          {activeSection === 'language' && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title-group">
                  <div className="settings-card-icon-pill">
                    <Globe size={20} />
                  </div>
                  <div>
                    <h2 className="settings-card-title">Language & Regional Standards</h2>
                    <p className="settings-card-desc">
                      Configure industry formatting rules, paper dimensions, and localization.
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '380px' }}>
                <div className="form-group" style={{ maxWidth: '400px' }}>
                  <PremiumSelect
                    label="Interface Language"
                    value={interfaceLanguage}
                    options={LANGUAGE_OPTIONS}
                    onChange={(val) => {
                      const selectedVal = typeof val === 'string' ? val : val.target.value;
                      setInterfaceLanguage(selectedVal);
                      localStorage.setItem('se_pref_language', selectedVal);
                    }}
                    accentColor="cyan"
                  />
                </div>

                <div className="form-group" style={{ maxWidth: '400px' }}>
                  <PremiumSelect
                    label="Screenplay Industry Standard"
                    value={industryStandard}
                    options={STANDARD_OPTIONS}
                    onChange={(val) => {
                      const selectedVal = typeof val === 'string' ? val : val.target.value;
                      setIndustryStandard(selectedVal);
                      localStorage.setItem('se_pref_standard', selectedVal);
                    }}
                    accentColor="cyan"
                  />
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              SECTION 11: ADVANCED & DEVELOPER API
              ========================================================= */}
          {activeSection === 'advanced' && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title-group">
                  <div className="settings-card-icon-pill">
                    <Cpu size={20} />
                  </div>
                  <div>
                    <h2 className="settings-card-title">Advanced & AI Configuration</h2>
                    <p className="settings-card-desc">
                      Developer API tokens, AI model creativity controls, and system diagnostic options.
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '520px' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: '6px' }}>
                    Studio AI API Key
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      readOnly
                      value={apiKey}
                      className="input-field"
                      style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(apiKey);
                        setCopiedKey(true);
                        setTimeout(() => setCopiedKey(false), 2000);
                      }}
                      className="neu-glass-btn"
                      style={{ padding: '0 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      {copiedKey ? <Check size={14} color="#10B981" /> : <Copy size={14} />}
                      <span>{copiedKey ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>
                    <span style={{ color: 'var(--text-main)' }}>AI Model Creativity Temperature</span>
                    <span
                      style={{
                        color: 'var(--color-cyan)',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        background: 'var(--neu-raised-bg)',
                        border: 'var(--glass-border)',
                        boxShadow: 'var(--neu-raised-shadow)',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 700
                      }}
                    >
                      {aiTemperature}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={aiTemperature}
                    onChange={(e) => {
                      setAiTemperature(Number(e.target.value));
                      localStorage.setItem('se_ai_temp', e.target.value);
                    }}
                    className="neu-slider"
                    style={{ width: '100%' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '6px' }}>
                    <span>0.1 (Strict Formatting)</span>
                    <span>1.0 (Wild Creativity)</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* =========================================================
          CONFIRM RESET MODAL DIALOGUE (Layered Glassmorphism)
          ========================================================= */}
      {showResetConfirm && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(5, 10, 20, 0.65)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '440px',
              background: 'var(--glass-bg)',
              backdropFilter: 'var(--glass-backdrop-blur)',
              WebkitBackdropFilter: 'var(--glass-backdrop-blur)',
              border: 'var(--glass-border)',
              borderRadius: '24px',
              padding: '32px',
              boxShadow: 'var(--glass-shadow-elevated)',
              position: 'relative'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', color: '#F59E0B' }}>
              <div className="settings-card-icon-pill" style={{ width: '42px', height: '42px', color: '#F59E0B' }}>
                <RotateCcw size={20} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                Reset Studio Settings?
              </h3>
            </div>

            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '24px' }}>
              This will restore the theme to <strong>Dark</strong>, reset accent colors to <strong>Electric Cyan</strong>, font scale to <strong>100%</strong>, and restore default interface preferences.
            </p>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="neu-glass-btn"
                style={{ flex: 1, padding: '12px', borderRadius: '12px' }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleExecuteReset}
                className="neu-glass-btn neu-glass-btn-primary"
                style={{ flex: 1, padding: '12px', borderRadius: '12px' }}
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
