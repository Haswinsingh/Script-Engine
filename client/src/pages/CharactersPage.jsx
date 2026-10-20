import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { BackToScriptEditor } from '../components/common/BackToScriptEditor';
import { api } from '../services/api';
import { useProject } from '../context/ProjectContext';
import { Users, Plus, Sparkles, Trash2, Shield, Target, UserCheck } from 'lucide-react';
import { PremiumSelect } from '../components/common/PremiumSelect';

const roleOptions = [
  { value: 'Protagonist', label: 'Protagonist', icon: Shield },
  { value: 'Antagonist', label: 'Antagonist', icon: Target },
  { value: 'Supporting', label: 'Supporting', icon: UserCheck }
];

export const CharactersPage = () => {
  const { projectId } = useParams();
  const { characters, addCharacter, deleteCharacter, loadProjectData } = useProject();
  const [name, setName] = useState('');
  const [role, setRole] = useState('Protagonist');
  const [personality, setPersonality] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (projectId) loadProjectData(projectId);
  }, [projectId]);

  const handleCreateCharacter = async (e) => {
    e.preventDefault();
    if (!name) return;
    await addCharacter(projectId, { name, role, personality });
    setName('');
    setPersonality('');
  };

  const handleGenerateAI = async () => {
    setGenerating(true);
    try {
      const data = await api.post('/characters/generate-ai', { role, genre: 'Sci-Fi' });
      if (data.character) {
        await addCharacter(projectId, data.character);
      }
    } catch (err) {} finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id) => {
    await deleteCharacter(id);
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div className="studio-workspace-container">
        <Sidebar />
        <ProjectNavPanel />
        <main className="dashboard-main-pane">
          <BackToScriptEditor />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Character Profiles</h1>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Develop character motivations, archetypes, and story arcs.</p>
            </div>
            <button onClick={handleGenerateAI} disabled={generating} className="cta-btn primary">
              <Sparkles size={16} /> {generating ? 'Generating AI Character...' : 'AI Generate Character'}
            </button>
          </div>

          <form onSubmit={handleCreateCharacter} className="glass-panel" style={{ padding: 16, marginBottom: 24, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Character Name (e.g. Dr. Aelia Vane)"
              className="input-field"
              style={{ flex: '1 1 200px', minWidth: 160 }}
              required
            />
            <div style={{ width: 160, flexShrink: 0 }}>
              <PremiumSelect
                value={role}
                options={roleOptions}
                onChange={(val) => setRole(typeof val === 'string' ? val : val.target.value)}
                accentColor="purple"
              />
            </div>
            <input
              type="text"
              value={personality}
              onChange={(e) => setPersonality(e.target.value)}
              placeholder="Personality traits"
              className="input-field"
              style={{ flex: '1 1 200px', minWidth: 160 }}
            />
            <button type="submit" className="cta-btn secondary" style={{ flexShrink: 0 }}>
              <Plus size={16} /> Create
            </button>
          </form>

          <div className="projects-grid">
            {characters.map((c) => (
              <div key={c._id} className="project-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: 12, background: 'rgba(0,242,254,0.15)', color: '#00f2fe' }}>{c.role}</span>
                  <button onClick={() => handleDelete(c._id)} className="del-icon-btn"><Trash2 size={14} /></button>
                </div>
                <h3 style={{ fontSize: '1.2rem', color: '#f8fafc', margin: '8px 0 4px 0' }}>{c.name}</h3>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{c.personality || 'No description provided.'}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

