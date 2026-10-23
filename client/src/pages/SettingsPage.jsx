import React, { useState } from 'react';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Settings, Shield, Palette, Sun, Moon, Laptop, Check, Monitor } from 'lucide-react';
import { api } from '../services/api';

const THEME_OPTIONS = [
  {
    id: 'light',
    name: 'Light',
    icon: Sun,
    badge: '☀️',
    label: 'Clean & Bright',
    description: 'Crisp daytime aesthetic with high readability, refined soft borders, and comfortable contrast.',
    previewType: 'light'
  },
  {
    id: 'dark',
    name: 'Dark',
    icon: Moon,
    badge: '🌙',
    label: 'Elegant Dark',
    description: 'Deep obsidian and midnight blue tones crafted for late-night focus and reduced eye strain.',
    previewType: 'dark'
  },
  {
    id: 'system',
    name: 'System Default',
    icon: Laptop,
    badge: '💻',
    label: 'Auto Detect',
    description: 'Synchronizes smoothly with your device’s operating system appearance in real-time.',
    previewType: 'system'
  }
];

export const SettingsPage = () => {
  const { user } = useAuth();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('appearance');
  const [fontSize, setFontSize] = useState(14);
  const [autosave, setAutosave] = useState(true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put('/users/password', { currentPassword, newPassword });
      setMsg('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setMsg(err.message || 'Password update failed');
    }
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div className="studio-workspace-container">
        <Sidebar />
        <main className="dashboard-main-pane" style={{ maxWidth: 860 }}>
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Studio Settings</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Customize global appearance, screenplay editor preferences, and account security.</p>
          </div>

          <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveTab('appearance')}
              className={`control-btn ${activeTab === 'appearance' ? 'active' : ''}`}
              aria-label="Appearance settings"
            >
              <Palette size={14} /> Appearance & Theme
            </button>
            <button
              onClick={() => setActiveTab('editor')}
              className={`control-btn ${activeTab === 'editor' ? 'active' : ''}`}
              aria-label="Editor settings"
            >
              <Settings size={14} /> Editor Preferences
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`control-btn ${activeTab === 'security' ? 'active' : ''}`}
              aria-label="Security settings"
            >
              <Shield size={14} /> Security
            </button>
          </div>

          {activeTab === 'appearance' && (
            <div className="glass-panel" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Palette size={18} color="var(--color-cyan)" /> Interface Theme
                  </h3>
                  <span className="glass-pill" style={{ fontSize: '0.75rem', padding: '4px 10px', color: 'var(--color-cyan)', fontWeight: 600 }}>
                    Active: {theme === 'system' ? `System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})` : theme === 'light' ? 'Light' : 'Dark'}
                  </span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 6, marginBottom: 0 }}>
                  Select your preferred interface color mode. Your preference is saved locally and applies instantly across the entire application, workspaces, and navigation.
                </p>
              </div>

              {/* Theme Options Grid */}
              <div className="appearance-settings-grid" role="radiogroup" aria-label="Theme selection">
                {THEME_OPTIONS.map((opt) => {
                  const isSelected = theme === opt.id;
                  const IconComponent = opt.icon;
                  return (
                    <div
                      key={opt.id}
                      className={`theme-card-option ${isSelected ? 'active' : ''}`}
                      onClick={() => setTheme(opt.id)}
                      onKeyDown={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          setTheme(opt.id);
                        }
                      }}
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={0}
                    >
                      {/* Visual Preview Window */}
                      <div className="theme-preview-box">
                        {opt.previewType === 'light' && (
                          <div className="theme-preview-inner preview-light">
                            <div className="preview-nav">
                              <span className="preview-dot dot-red" />
                              <span className="preview-dot dot-yellow" />
                              <span className="preview-dot dot-green" />
                              <div className="preview-bar" />
                            </div>
                            <div className="preview-layout">
                              <div className="preview-sidebar" />
                              <div className="preview-content">
                                <div className="preview-card" />
                                <div className="preview-card" style={{ width: '70%' }} />
                              </div>
                            </div>
                          </div>
                        )}

                        {opt.previewType === 'dark' && (
                          <div className="theme-preview-inner preview-dark">
                            <div className="preview-nav">
                              <span className="preview-dot dot-red" />
                              <span className="preview-dot dot-yellow" />
                              <span className="preview-dot dot-green" />
                              <div className="preview-bar" />
                            </div>
                            <div className="preview-layout">
                              <div className="preview-sidebar" />
                              <div className="preview-content">
                                <div className="preview-card" />
                                <div className="preview-card" style={{ width: '70%' }} />
                              </div>
                            </div>
                          </div>
                        )}

                        {opt.previewType === 'system' && (
                          <div className="theme-preview-inner preview-system">
                            <div className="system-split">
                              <div className="system-half preview-light">
                                <div className="preview-nav">
                                  <span className="preview-dot dot-red" />
                                  <div className="preview-bar" />
                                </div>
                                <div className="preview-layout">
                                  <div className="preview-sidebar" />
                                  <div className="preview-content">
                                    <div className="preview-card" />
                                  </div>
                                </div>
                              </div>
                              <div className="system-half preview-dark">
                                <div className="preview-nav">
                                  <div className="preview-bar" />
                                </div>
                                <div className="preview-layout">
                                  <div className="preview-sidebar" />
                                  <div className="preview-content">
                                    <div className="preview-card" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Details & Selection Indicator */}
                      <div className="theme-card-body">
                        <div className="theme-card-header">
                          <div className="theme-card-title">
                            <IconComponent size={16} color={isSelected ? 'var(--color-cyan)' : 'var(--text-main)'} />
                            <span>{opt.name}</span>
                            <span style={{ fontSize: '0.85rem' }}>{opt.badge}</span>
                          </div>
                          <div className="theme-radio-indicator">
                            {isSelected && <Check size={12} strokeWidth={3} />}
                          </div>
                        </div>
                        <p className="theme-card-desc">{opt.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Status info box */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 12,
                  background: 'var(--bg-card-header, rgba(255, 255, 255, 0.03))',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Monitor size={15} color="var(--color-cyan)" />
                  <span>
                    Current preference: <strong style={{ color: 'var(--text-main)' }}>{theme.charAt(0).toUpperCase() + theme.slice(1)}</strong>
                    {theme === 'system' && ` (OS detected: ${resolvedTheme})`}
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>Stored in browser localStorage</span>
              </div>
            </div>
          )}

          {activeTab === 'editor' && (
            <div className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3>Screenplay Editor Preferences</h3>
              <div className="form-group">
                <label>Editor Font Size ({fontSize}pt)</label>
                <input
                  type="range"
                  min="12"
                  max="18"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  style={{ width: '100%' }}
                />
              </div>
              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input
                  type="checkbox"
                  id="autosave"
                  checked={autosave}
                  onChange={(e) => setAutosave(e.target.checked)}
                />
                <label htmlFor="autosave" style={{ margin: 0 }}>Enable Debounced Real-time Cloud Autosave</label>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <form onSubmit={handlePasswordUpdate} className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3>Security & Password</h3>
              {msg && <div style={{ color: '#10b981', fontSize: '0.85rem' }}>{msg}</div>}
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
              <button type="submit" className="cta-btn primary">Update Password</button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};
