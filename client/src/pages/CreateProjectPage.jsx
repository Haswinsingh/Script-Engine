import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { api } from '../services/api';
import {
  Film,
  ArrowRight,
  Sparkles,
  CheckCircle,
  Clapperboard,
  Tv,
  PlayCircle,
  Smile,
  Target,
  Zap,
  Ghost,
  Heart,
  Theater
} from 'lucide-react';
import { PremiumSelect } from '../components/common/PremiumSelect';

const formatOptions = [
  { value: 'Feature Film', label: 'Feature Film (90-120 mins)', icon: Clapperboard },
  { value: 'Short Film', label: 'Short Film (5-30 mins)', icon: Film },
  { value: 'TV Series', label: 'TV Series Pilot (60 mins)', icon: Tv },
  { value: 'Web Series', label: 'Web Series Episode', icon: PlayCircle },
  { value: 'Episode', label: 'Half-Hour Comedy Episode', icon: Smile }
];

const genreOptions = [
  { value: 'Sci-Fi', label: 'Sci-Fi', icon: Sparkles },
  { value: 'Drama', label: 'Drama', icon: Theater },
  { value: 'Thriller', label: 'Thriller', icon: Target },
  { value: 'Action', label: 'Action', icon: Zap },
  { value: 'Comedy', label: 'Comedy', icon: Smile },
  { value: 'Horror', label: 'Horror', icon: Ghost },
  { value: 'Romance', label: 'Romance', icon: Heart }
];

export const CreateProjectPage = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [logline, setLogline] = useState('');
  const [genre, setGenre] = useState('Sci-Fi');
  const [format, setFormat] = useState('Feature Film');
  const [language, setLanguage] = useState('English');
  const [targetDuration, setTargetDuration] = useState('120 mins');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title) {
      setError('Please enter a project title');
      return;
    }

    setLoading(true);
    try {
      const data = await api.post('/projects', {
        title,
        logline,
        genre,
        format,
        language,
        targetDuration,
        description
      });

      if (data.project) {
        navigate(`/projects/${data.project._id}/editor`);
      }
    } catch (err) {
      setError(err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <main className="dashboard-main-pane" style={{ maxWidth: 760 }}>
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#00E5FF', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>
              <Sparkles size={14} /> NEW SCREENPLAY WORKSPACE
            </div>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.8rem', fontWeight: 800 }}>Create Project</h1>
            <p style={{ color: '#94A3B8', fontSize: '0.88rem', marginTop: 4 }}>
              Configure story parameters, format, and genre for your new film development.
            </p>
          </div>

          {error && <div className="auth-error-banner" style={{ marginBottom: 20 }}>{error}</div>}

          <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="form-group">
              <label>Project Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CHRONO: THE QUANTUM INITIATIVE"
                required
                className="input-field"
                style={{ fontSize: '1.05rem', fontWeight: 600 }}
              />
            </div>

            <div className="form-group">
              <label>Logline Hook</label>
              <textarea
                value={logline}
                onChange={(e) => setLogline(e.target.value)}
                placeholder="A brief 1-2 sentence hook describing your story premise..."
                className="input-field"
                rows="3"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div className="form-group">
                <PremiumSelect
                  label="Script Format"
                  value={format}
                  options={formatOptions}
                  onChange={(val) => setFormat(typeof val === 'string' ? val : val.target.value)}
                  accentColor="cyan"
                  icon={Clapperboard}
                />
              </div>

              <div className="form-group">
                <PremiumSelect
                  label="Primary Genre"
                  value={genre}
                  options={genreOptions}
                  onChange={(val) => setGenre(typeof val === 'string' ? val : val.target.value)}
                  accentColor="purple"
                  icon={Sparkles}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div className="form-group">
                <label>Language</label>
                <input
                  type="text"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Target Est. Duration</label>
                <input
                  type="text"
                  value={targetDuration}
                  onChange={(e) => setTargetDuration(e.target.value)}
                  placeholder="e.g. 115 mins"
                  className="input-field"
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
              <button type="submit" disabled={loading} className="cta-btn primary" style={{ flex: 1, padding: '12px 24px' }}>
                <span>{loading ? 'Creating Project...' : 'CREATE & OPEN EDITOR'}</span>
                <ArrowRight size={18} />
              </button>

              <button type="button" onClick={() => navigate('/dashboard')} className="cta-btn secondary">
                Cancel
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};
