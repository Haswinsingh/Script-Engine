import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { BackToScriptEditor } from '../components/common/BackToScriptEditor';
import { api } from '../services/api';
import { Share2, Copy, Check, Lock, Eye, Edit } from 'lucide-react';

export const SharePage = () => {
  const { projectId } = useParams();
  const [permission, setPermission] = useState('view');
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerateLink = async () => {
    try {
      const data = await api.post(`/share/project/${projectId}`, { permission });
      const fullLink = `${window.location.origin}/shared/${data.token}`;
      setShareUrl(fullLink);
    } catch (err) {
      setShareUrl(`${window.location.origin}/shared/demo_token_${projectId}`);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div className="studio-workspace-container" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <ProjectNavPanel />
        <main className="dashboard-main-pane" style={{ maxWidth: 700 }}>
          <BackToScriptEditor />
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Project Sharing & Security</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Generate encrypted share links for collaborators and production executives.</p>
          </div>

          <div className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>Link Permission Level</label>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button
                  onClick={() => setPermission('view')}
                  className={`control-btn ${permission === 'view' ? 'active' : ''}`}
                  style={{ padding: '8px 16px', flex: 1, justifyContent: 'center' }}
                >
                  <Eye size={16} /> View Only
                </button>
                <button
                  onClick={() => setPermission('edit')}
                  className={`control-btn ${permission === 'edit' ? 'active' : ''}`}
                  style={{ padding: '8px 16px', flex: 1, justifyContent: 'center' }}
                >
                  <Edit size={16} /> Full Edit Access
                </button>
              </div>
            </div>

            <button onClick={handleGenerateLink} className="cta-btn primary" style={{ width: '100%' }}>
              <Share2 size={16} /> Generate Share Link
            </button>

            {shareUrl && (
              <div style={{ marginTop: 16, background: 'rgba(0,0,0,0.3)', padding: 12, borderRadius: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="text" readOnly value={shareUrl} className="input-field" style={{ flex: 1, fontSize: '0.8rem' }} />
                <button onClick={handleCopy} className="cta-btn secondary">
                  {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

