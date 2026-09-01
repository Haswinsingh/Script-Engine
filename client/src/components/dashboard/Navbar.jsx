import React from 'react';
import { Film, Sparkles, Folder, Save, User, RefreshCw } from 'lucide-react';

export const Navbar = ({ onReplayIntro, isLoading, loadingStep }) => {
  return (
    <nav className="studio-navbar">
      <div className="brand-badge" onClick={onReplayIntro} title="Click to replay intro animation">
        <div className="badge-text">SCRIPT ENGINE</div>
        <span className="glass-pill" style={{ padding: '2px 8px', fontSize: '0.65rem', color: '#00f2fe' }}>
          PRO AI v2.4
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: '#94a3b8' }}>
          <Folder size={16} />
          <span style={{ fontWeight: 600, color: '#f1f5f9' }}>CHRONO — Sci-Fi Feature Film</span>
        </div>
        <span className="glass-pill" style={{ padding: '4px 10px', fontSize: '0.75rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Save size={12} /> Cloud Autosaved
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>

        <div className="glass-pill" style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a855f7' }}>
          <User size={18} />
        </div>
      </div>
    </nav>
  );
};
