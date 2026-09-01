import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { api } from '../services/api';
import { Trash2, RotateCcw, AlertTriangle } from 'lucide-react';

export const TrashPage = () => {
  const [deletedProjects, setDeletedProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTrash = async () => {
    try {
      const data = await api.get('/projects?filter=trash');
      setDeletedProjects(data.projects || []);
    } catch (err) {} finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrash();
  }, []);

  const handleRestore = async (id) => {
    try {
      await api.post(`/projects/${id}/restore`);
      fetchTrash();
    } catch (err) {}
  };

  const handlePermanentDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this project? This cannot be undone.')) return;
    try {
      await api.delete(`/projects/${id}/permanent`);
      fetchTrash();
    } catch (err) {}
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <main className="dashboard-main-pane">
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Trash Bin</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Restore deleted projects or permanently purge them.</p>
          </div>

          {loading ? (
            <div>Loading...</div>
          ) : deletedProjects.length === 0 ? (
            <div className="empty-projects-state">
              <Trash2 size={36} color="#64748b" style={{ margin: '0 auto 12px auto' }} />
              <h3>Trash Bin is Empty</h3>
              <p>No deleted projects found.</p>
            </div>
          ) : (
            <div className="projects-grid">
              {deletedProjects.map((p) => (
                <div key={p._id} className="project-card" style={{ border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <h3 style={{ color: '#f8fafc' }}>{p.title}</h3>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '8px 0' }}>{p.logline || 'Deleted project'}</p>

                  <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                    <button onClick={() => handleRestore(p._id)} className="cta-btn primary" style={{ flex: 1, padding: '6px 12px', fontSize: '0.75rem' }}>
                      <RotateCcw size={12} /> Restore
                    </button>
                    <button onClick={() => handlePermanentDelete(p._id)} className="cta-btn secondary" style={{ borderColor: '#ef4444', color: '#ef4444', padding: '6px 12px', fontSize: '0.75rem' }}>
                      Delete Forever
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
