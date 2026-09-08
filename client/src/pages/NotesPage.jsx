import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { BackToScriptEditor } from '../components/common/BackToScriptEditor';
import { api } from '../services/api';
import { useProject } from '../context/ProjectContext';
import { StickyNote, Plus, Trash2, Pin } from 'lucide-react';

export const NotesPage = () => {
  const { projectId } = useParams();
  const { notes, addNote, deleteNote, loadProjectData } = useProject();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (projectId) loadProjectData(projectId);
  }, [projectId]);

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!title) return;
    await addNote(projectId, { title, content });
    setTitle('');
    setContent('');
  };

  const handleDelete = async (id) => {
    await deleteNote(id);
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div className="studio-workspace-container" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <ProjectNavPanel />
        <main className="dashboard-main-pane">
          <BackToScriptEditor />
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Project Notes</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Keep track of research, scene ideas, and director notes.</p>
          </div>

          <form onSubmit={handleCreateNote} className="glass-panel" style={{ padding: 16, marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note Title"
              className="input-field"
              required
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note content..."
              className="input-field"
              rows="3"
            />
            <button type="submit" className="cta-btn primary" style={{ alignSelf: 'flex-start' }}>
              <Plus size={16} /> Save Note
            </button>
          </form>

          <div className="projects-grid">
            {notes.map((n) => (
              <div key={n._id} className="project-card" style={{ background: n.isPinned ? 'rgba(0,242,254,0.06)' : undefined }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Pin size={14} color={n.isPinned ? '#00f2fe' : '#64748b'} />
                  <button onClick={() => handleDelete(n._id)} className="del-icon-btn"><Trash2 size={14} /></button>
                </div>
                <h4 style={{ color: '#f8fafc', margin: '8px 0' }}>{n.title}</h4>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{n.content}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

