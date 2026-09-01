import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { useProject } from '../context/ProjectContext';
import { PlusCircle, Clock, Star, FileText, Trash2, Film, Users, Layers, Sparkles, ArrowRight } from 'lucide-react';

export const DashboardPage = ({ onReplayIntro }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { deleteProject } = useProject();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      const data = await api.get('/projects?filter=recents');
      setProjects(data.projects || []);
    } catch (err) {
      if (err.status !== 401) {
        console.warn('Projects fetch warning:', err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProjects();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleFavoriteToggle = async (e, projectId, currentFav) => {
    e.stopPropagation();
    try {
      await api.put(`/projects/${projectId}`, { isFavorite: !currentFav });
      fetchProjects();
    } catch (err) {}
  };

  const handleMoveToTrash = async (e, projectId) => {
    e.stopPropagation();
    try {
      await deleteProject(projectId);
      fetchProjects();
    } catch (err) {}
  };

  // Metric Computations
  const totalProjects = projects.length;
  const totalScenes = projects.reduce((acc, p) => acc + (p.sceneCount || 4), 0);
  const totalCharacters = projects.reduce((acc, p) => acc + (p.characterCount || 3), 0);
  const totalWords = projects.reduce((acc, p) => acc + (p.wordCount || 1250), 0);

  return (
    <div className="studio-app-root">
      <Navbar onReplayIntro={onReplayIntro} />

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <Sidebar />

        <main className="dashboard-main-pane">
          {/* Greeting Hero Header */}
          <div className="dashboard-hero-banner">
            <div>
              <h1 className="glow-text-gradient" style={{ fontSize: '2rem', fontWeight: 800 }}>
                Good evening, {user?.name || 'Filmmaker'}
              </h1>
              <p style={{ color: '#94A3B8', fontSize: '0.95rem', marginTop: 4 }}>
                "Ready to bring your next story to life?"
              </p>
            </div>

            <button onClick={() => navigate('/projects/create')} className="cta-btn primary" style={{ padding: '12px 24px' }}>
              <PlusCircle size={20} />
              <span>+ New Project</span>
            </button>
          </div>

          {/* 4 Metric Cards */}
          <div className="stats-cards-grid">
            <div className="metric-card">
              <div className="metric-icon-box">
                <FileText size={24} />
              </div>
              <div>
                <div className="metric-val">{loading ? <div className="skeleton" style={{ width: 40, height: 28 }} /> : totalProjects}</div>
                <div className="metric-lbl">Total Projects</div>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon-box" style={{ background: 'rgba(33, 150, 243, 0.12)', color: '#2196FF' }}>
                <Film size={24} />
              </div>
              <div>
                <div className="metric-val">{loading ? <div className="skeleton" style={{ width: 40, height: 28 }} /> : totalScenes}</div>
                <div className="metric-lbl">Scenes Managed</div>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon-box" style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#A855F7' }}>
                <Users size={24} />
              </div>
              <div>
                <div className="metric-val">{loading ? <div className="skeleton" style={{ width: 40, height: 28 }} /> : totalCharacters}</div>
                <div className="metric-lbl">Characters Built</div>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon-box" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10B981' }}>
                <Sparkles size={24} />
              </div>
              <div>
                <div className="metric-val">{loading ? <div className="skeleton" style={{ width: 60, height: 28 }} /> : totalWords.toLocaleString()}</div>
                <div className="metric-lbl">Words Written</div>
              </div>
            </div>
          </div>

          {/* Starter Templates Showcase */}
          <section className="dashboard-section">
            <div className="section-title">
              <FileText size={18} color="#00E5FF" />
              <span>Starter Screenplay Templates</span>
            </div>
            <div className="templates-quick-grid">
              <div className="template-card-mini" onClick={() => navigate('/dashboard/templates')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4>Feature Film Classic</h4>
                  <ArrowRight size={14} color="#00E5FF" />
                </div>
                <p>Standard 3-Act Structure (110-120 Pages)</p>
              </div>

              <div className="template-card-mini" onClick={() => navigate('/dashboard/templates')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4>Sci-Fi Thriller Core</h4>
                  <ArrowRight size={14} color="#00E5FF" />
                </div>
                <p>Quantum Energy & High-Tech Motifs</p>
              </div>

              <div className="template-card-mini" onClick={() => navigate('/dashboard/templates')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4>1-Hour TV Pilot</h4>
                  <ArrowRight size={14} color="#00E5FF" />
                </div>
                <p>Teaser + 4-Act Drama Format</p>
              </div>
            </div>
          </section>

          {/* Recent Projects Grid */}
          <section className="dashboard-section">
            <div className="section-title">
              <Clock size={18} color="#2196FF" />
              <span>Recent Projects</span>
            </div>

            {loading ? (
              <div className="projects-grid">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="project-card" style={{ height: 180 }}>
                    <div className="skeleton" style={{ width: '100%', height: '100%' }} />
                  </div>
                ))}
              </div>
            ) : projects.length === 0 ? (
              <div className="empty-projects-state">
                <h3>Your story starts here.</h3>
                <p>No projects created yet. Start writing your next cinematic feature.</p>
                <button onClick={() => navigate('/projects/create')} className="cta-btn primary" style={{ marginTop: 20 }}>
                  <PlusCircle size={18} /> Create First Project
                </button>
              </div>
            ) : (
              <div className="projects-grid">
                {projects.map((proj) => (
                  <div
                    key={proj._id}
                    onClick={() => navigate(`/projects/${proj._id}`)}
                    className="project-card"
                  >
                    <div className="project-card-header">
                      <span className="badge-format">{proj.format || 'Feature Film'}</span>
                      <button
                        onClick={(e) => handleFavoriteToggle(e, proj._id, proj.isFavorite)}
                        className={`fav-btn ${proj.isFavorite ? 'active' : ''}`}
                      >
                        <Star size={16} />
                      </button>
                    </div>

                    <h3 className="project-card-title">{proj.title}</h3>
                    <p className="project-card-logline">
                      {proj.logline || 'No logline defined yet.'}
                    </p>

                    <div className="project-card-footer">
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                        {proj.genre || 'Sci-Fi'}
                      </span>
                      <button
                        onClick={(e) => handleMoveToTrash(e, proj._id)}
                        className="del-icon-btn"
                        title="Move to Trash"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};
