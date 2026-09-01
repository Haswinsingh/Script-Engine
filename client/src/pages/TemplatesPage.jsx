import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { api } from '../services/api';
import { FileText, Sparkles, ArrowRight } from 'lucide-react';

const TEMPLATES = [
  {
    id: 'feature_film',
    title: 'Feature Film Classic 3-Act',
    genre: 'Drama / Thriller',
    format: 'Feature Film',
    description: 'Standard 110-120 page feature film template with Act 1 Setup, Inciting Incident, Midpoint, and Climax outline.',
    script: `INT. MAIN CHAMBER - NIGHT\n\nRain hammers against the high-tech windows.\n\nPROTAGONIST\nWe have 30 seconds before the timeline seals.\n\nANTAGONIST\nThen let it seal.`
  },
  {
    id: 'scifi_thriller',
    title: 'Sci-Fi Quantum Core',
    genre: 'Sci-Fi',
    format: 'Feature Film',
    description: 'Futuristic sci-fi screenplay format with high-tech energy descriptions and AI core motifs.',
    script: `EXT. QUANTUM LAB - NIGHT (2088)\n\nConduit lines pulse in neon cyan brilliance.\n\nDR. AELIA VANE\nThe temporal matrix is holding at 99.4%.`
  },
  {
    id: 'tv_episode',
    title: '1-Hour Drama Pilot',
    genre: 'Drama',
    format: 'Series Episode',
    description: 'Teaser + 4-Act structure ideal for television drama pilots and streaming series.',
    script: `TEASER\n\nINT. POLICE HEADQUARTERS - DAY\n\nDET. MILLER reviews cold case files under flickering fluorescent light.`
  },
  {
    id: 'short_film',
    title: 'Short Film Showcase',
    genre: 'Indie / Short',
    format: 'Short Film',
    description: 'Compact 10-15 page screenplay format focused on tight character conflict.',
    script: `INT. COFFEE SHOP - DAY\n\nTwo strangers sit across from each other. A lone key lies between them.`
  }
];

export const TemplatesPage = () => {
  const navigate = useNavigate();

  const handleUseTemplate = async (tmpl) => {
    try {
      const data = await api.post('/projects/use-template', {
        templateName: tmpl.title,
        genre: tmpl.genre,
        format: tmpl.format,
        sampleScript: tmpl.script
      });
      if (data.project) {
        navigate(`/projects/${data.project._id}/editor`);
      }
    } catch (err) {
      navigate('/projects/create');
    }
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <main className="dashboard-main-pane">
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Screenplay Templates</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Select a pre-formatted template to kickstart your next script.</p>
          </div>

          <div className="projects-grid">
            {TEMPLATES.map((tmpl) => (
              <div key={tmpl.id} className="project-card" style={{ border: '1px solid rgba(0, 242, 254, 0.2)' }}>
                <div className="project-card-header">
                  <span className="badge-format" style={{ color: '#00f2fe' }}>{tmpl.format}</span>
                  <span style={{ fontSize: '0.75rem', color: '#a855f7' }}>{tmpl.genre}</span>
                </div>

                <h3 className="project-card-title" style={{ marginTop: 8 }}>{tmpl.title}</h3>
                <p className="project-card-logline" style={{ height: 60 }}>{tmpl.description}</p>

                <button
                  onClick={() => handleUseTemplate(tmpl)}
                  className="cta-btn primary"
                  style={{ width: '100%', marginTop: 16, padding: '8px 12px', fontSize: '0.8rem' }}
                >
                  <Sparkles size={14} /> Use Template
                </button>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};
