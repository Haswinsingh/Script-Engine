import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { BackToScriptEditor } from '../components/common/BackToScriptEditor';
import { api } from '../services/api';
import { useProject } from '../context/ProjectContext';
import { Layers, Plus, Trash2 } from 'lucide-react';
import { PremiumSelect } from '../components/common/PremiumSelect';

const actOptions = [
  { value: 'Act I', label: 'Act I', icon: Layers },
  { value: 'Act II', label: 'Act II', icon: Layers },
  { value: 'Act III', label: 'Act III', icon: Layers }
];

export const StoryPage = () => {
  const { projectId } = useParams();
  const { storyBeats, addStoryBeat, deleteStoryBeat, loadProjectData } = useProject();
  const [act, setAct] = useState('Act I');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (projectId) loadProjectData(projectId);
  }, [projectId]);

  const handleAddBeat = async (e) => {
    e.preventDefault();
    if (!title) return;
    await addStoryBeat(projectId, { act, title, description });
    setTitle('');
    setDescription('');
  };

  const handleDeleteBeat = async (id) => {
    await deleteStoryBeat(id);
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <ProjectNavPanel />
        <main className="dashboard-main-pane">
          <BackToScriptEditor />
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Story Beat Structure</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Map your story arc across Act I, Act II, and Act III.</p>
          </div>

          <form
            onSubmit={handleAddBeat}
            className="glass-panel"
            style={{
              padding: 16,
              marginBottom: 24,
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              position: 'relative',
              zIndex: 20
            }}
          >
            <div style={{ width: 160, position: 'relative', zIndex: 30 }}>
              <PremiumSelect
                value={act}
                options={actOptions}
                onChange={(val) => setAct(typeof val === 'string' ? val : val.target.value)}
                accentColor="cyan"
              />
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Beat Title (e.g. Inciting Incident)"
              className="input-field"
              style={{ flex: 1 }}
              required
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Beat Description"
              className="input-field"
              style={{ flex: 1 }}
            />
            <button type="submit" className="cta-btn primary">
              <Plus size={16} /> Add Beat
            </button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            {['Act I', 'Act II', 'Act III'].map((actName) => (
              <div key={actName} className="glass-panel" style={{ padding: 16 }}>
                <h3 style={{ fontSize: '1.1rem', color: '#00f2fe', marginBottom: 12 }}>{actName}</h3>
                {storyBeats.filter(b => b.act === actName).map(b => (
                  <div key={b._id} style={{ background: 'rgba(255,255,255,0.04)', padding: 12, borderRadius: 8, marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong style={{ fontSize: '0.85rem', color: '#f8fafc' }}>{b.title}</strong>
                      <button onClick={() => handleDeleteBeat(b._id)} className="del-icon-btn"><Trash2 size={12} /></button>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }}>{b.description}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

