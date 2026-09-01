import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { api } from '../services/api';
import { useProject } from '../context/ProjectContext';
import { Clock, Star, Trash2, Edit3, ArrowRight } from 'lucide-react';

export const RecentsPage = () => {
  const navigate = useNavigate();
  const { deleteProject } = useProject();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRecents = async () => {
      try {
        const data = await api.get('/projects?filter=recents');
        setProjects(data.projects || []);
      } catch (err) {} finally {
        setLoading(false);
      }
    };
    loadRecents();
  }, []);

  const handleFavoriteToggle = async (e, projectId, currentFav) => {
    e.stopPropagation();
    try {
      await api.put(`/projects/${projectId}`, { isFavorite: !currentFav });
      setProjects(projects.map(p => p._id === projectId ? { ...p, isFavorite: !currentFav } : p));
    } catch (err) {}
  };

  const handleTrash = async (e, projectId) => {
    e.stopPropagation();
    try {
      await deleteProject(projectId);
      setProjects(projects.filter(p => p._id !== projectId));
    } catch (err) {}
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <main className="dashboard-main-pane">
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Recently Opened Projects</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Jump back into your recent writing sessions.</p>
          </div>

          {loading ? (
            <div>Loading...</div>
          ) : projects.length === 0 ? (
            <div className="empty-projects-state">
              <p>No recent projects found.</p>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map(p => (
                <div key={p._id} onClick={() => navigate(`/projects/${p._id}`)} className="project-card">
                  <div className="project-card-header">
                    <span className="badge-format">{p.format || 'Feature'}</span>
                    <button onClick={(e) => handleFavoriteToggle(e, p._id, p.isFavorite)} className={`fav-btn ${p.isFavorite ? 'active' : ''}`}>
                      <Star size={16} />
                    </button>
                  </div>
                  <h3 className="project-card-title">{p.title}</h3>
                  <p className="project-card-logline">{p.logline || 'No logline defined.'}</p>
                  <div className="project-card-footer">
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(p.lastOpenedAt || p.updatedAt).toLocaleDateString()}</span>
                    <button onClick={(e) => handleTrash(e, p._id)} className="del-icon-btn"><Trash2 size={14} /></button>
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
