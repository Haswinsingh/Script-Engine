import React from 'react';
import { useNavigate } from 'react-router-dom';

export const Footer = () => {
  const navigate = useNavigate();

  return (
    <footer id="about" className="landing-footer">
      <div className="footer-content">
        <div>
          <div className="badge-text" style={{ fontSize: '1.4rem' }}>SCRIPT ENGINE</div>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: 8, maxWidth: 300 }}>
            Where Stories Begin. AI Brings Them to Life. Next-generation screenplay & film production platform.
          </p>
        </div>

        <div className="footer-links-grid">
          <div>
            <h4>Platform</h4>
            <span onClick={() => navigate('/')}>Home</span>
            <span onClick={() => navigate('/dashboard/templates')}>Templates</span>
            <span onClick={() => navigate('/login')}>Login</span>
            <span onClick={() => navigate('/signup')}>Get Started</span>
          </div>

          <div>
            <h4>Features</h4>
            <span>AI Screenplay Assistant</span>
            <span>Character Generator</span>
            <span>Scene Manager</span>
            <span>Story Beat Sheet</span>
            <span>PDF Export</span>
          </div>

          <div>
            <h4>Support</h4>
            <span onClick={() => navigate('/support')}>Support Center</span>
            <span onClick={() => navigate('/support')}>FAQ</span>
            <span onClick={() => navigate('/privacy')}>Privacy Policy</span>
            <span onClick={() => navigate('/terms')}>Terms of Service</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} SCRIPT ENGINE AI Inc. All rights reserved.</span>
        <span>Built for Screenwriters, Filmmakers & Storytellers.</span>
      </div>
    </footer>
  );
};
