import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { useProject } from '../context/ProjectContext';
import { FileText, Film, Users, Layers, MessageSquare, StickyNote, Download, Share2 } from 'lucide-react';

export const ProjectOverviewPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { activeProject, loadProjectData } = useProject();

  useEffect(() => {
    if (projectId) loadProjectData(projectId);
  }, [projectId]);

  const tabs = [
    { label: 'Screenplay Editor', path: `/projects/${projectId}/editor`, icon: FileText },
    { label: 'Scene Manager', path: `/projects/${projectId}/scenes`, icon: Film },
    { label: 'Characters', path: `/projects/${projectId}/characters`, icon: Users },
    { label: 'Story Beats', path: `/projects/${projectId}/story`, icon: Layers },
    { label: 'AI Assistant', path: `/projects/${projectId}/ai`, icon: MessageSquare },
    { label: 'Notes', path: `/projects/${projectId}/notes`, icon: StickyNote },
    { label: 'Export', path: `/projects/${projectId}/export`, icon: Download },
    { label: 'Sharing', path: `/projects/${projectId}/share`, icon: Share2 }
  ];

  return (
    <div className="studio-app-root">
      <Navbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <main className="dashboard-main-pane">
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.8rem', fontWeight: 800 }}>
              {activeProject ? activeProject.title : 'Loading Project...'}
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: 4 }}>
              {activeProject ? activeProject.logline || activeProject.description : 'Project Workspace'}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 24 }}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <div
                  key={tab.path}
                  onClick={() => navigate(tab.path)}
                  className="project-card"
                  style={{ cursor: 'pointer', textAlign: 'center', padding: 24 }}
                >
                  <Icon size={28} color="#00f2fe" style={{ margin: '0 auto 12px auto' }} />
                  <h3 style={{ fontSize: '1rem', color: '#f8fafc' }}>{tab.label}</h3>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4, display: 'block' }}>Open Subsystem</span>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
};

