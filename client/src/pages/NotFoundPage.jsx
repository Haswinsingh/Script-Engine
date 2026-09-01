import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Film, Home } from 'lucide-react';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="studio-app-root" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24 }}>
      <Navbar />

      <div className="glass-panel" style={{ marginTop: 100, maxWidth: 500, padding: 48, textAlign: 'center' }}>
        <Film size={56} color="#00f2fe" style={{ margin: '0 auto 16px auto' }} />
        <h1 className="glow-text-gradient" style={{ fontSize: '2.5rem', fontWeight: 800 }}>404</h1>
        <h2 style={{ color: '#f8fafc', margin: '8px 0 16px 0' }}>Scene Not Found</h2>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: 24 }}>
          The scene or page you are looking for has been cut from the script or moved to a different timeline.
        </p>

        <button onClick={() => navigate('/dashboard')} className="cta-btn primary" style={{ margin: '0 auto' }}>
          <Home size={16} /> Return to Dashboard
        </button>
      </div>
    </div>
  );
};
