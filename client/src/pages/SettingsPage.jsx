import React, { useState } from 'react';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { useAuth } from '../context/AuthContext';
import { Settings, Shield, Eye, Bell, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

export const SettingsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('editor');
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
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <main className="dashboard-main-pane" style={{ maxWidth: 800 }}>
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Studio Settings</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Configure editor preferences, security, and appearance.</p>
          </div>

          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <button onClick={() => setActiveTab('editor')} className={`control-btn ${activeTab === 'editor' ? 'active' : ''}`}>
              <Settings size={14} /> Editor Preferences
            </button>
            <button onClick={() => setActiveTab('security')} className={`control-btn ${activeTab === 'security' ? 'active' : ''}`}>
              <Shield size={14} /> Security
            </button>
          </div>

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
