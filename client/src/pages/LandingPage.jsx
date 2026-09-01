import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { Sparkles, ArrowRight, Star } from 'lucide-react';

export const LandingPage = ({ onReplayIntro }) => {
  const navigate = useNavigate();

  return (
    <div className="landing-root">
      <Navbar onReplayIntro={onReplayIntro} />

      {/* Cinematic Full-Screen Hero Section */}
      <section className="landing-hero">
        {/* Fixed Background Image Layer */}
        <div className="hero-background">
          <img
            src="/background-image.png"
            alt="Script Engine Film Production Background"
            onError={(e) => {
              e.target.src = '/src/assets/background-image.png';
            }}
          />
        </div>

        {/* Cinematic Dark Overlays */}
        <div className="hero-overlay" />
        <div className="hero-vignette" />

        {/* Hero 2-Column Grid Content Wrapper */}
        <div className="hero-content">
          <div className="hero-content-grid">
            {/* Left Column: Hero Text & CTAs */}
            <motion.div
              className="hero-text-col"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="hero-badge-pill">
                <Sparkles size={13} color="#00E5FF" />
                <span>AI-POWERED SCREENPLAY STUDIO</span>
              </div>

              <h1 className="hero-title">
                Where Stories Begin.<br />
                <span className="hero-title-cyan">AI Brings </span>
                <span className="hero-title-purple">Them to Life.</span>
              </h1>

              <p className="hero-subtitle">
                The next-generation AI platform for screenwriters, filmmakers, and storytellers — create professional screenplays faster, smarter, and without limits.
              </p>

              <div className="hero-cta-group">
                <button
                  onClick={() => navigate('/signup')}
                  className="cta-btn primary-gradient"
                >
                  <span>Get Started Free</span>
                  <ArrowRight size={18} />
                </button>

                <button
                  onClick={() => navigate('/features')}
                  className="cta-btn glass-secondary"
                >
                  <span>Explore Features</span>
                </button>
              </div>

              {/* Social Proof Trust Bar */}
              <div className="trust-bar">
                <div className="avatar-group">
                  <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100" alt="Screenwriter" className="trust-avatar" />
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100" alt="Filmmaker" className="trust-avatar" />
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100" alt="Director" className="trust-avatar" />
                  <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100" alt="Producer" className="trust-avatar" />
                </div>

                <div className="trust-text-box">
                  <div className="stars-row">
                    <Star size={14} fill="#F59E0B" color="#F59E0B" />
                    <Star size={14} fill="#F59E0B" color="#F59E0B" />
                    <Star size={14} fill="#F59E0B" color="#F59E0B" />
                    <Star size={14} fill="#F59E0B" color="#F59E0B" />
                    <Star size={14} fill="#F59E0B" color="#F59E0B" />
                  </div>
                  <p className="trust-caption">
                    Trusted by 10,000+ screenwriters and filmmakers worldwide to tell their best stories.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Large Glowing Script Engine Logo Visual */}
            <motion.div
              className="hero-logo-col"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.2 }}
            >
              <div className="hero-logo-wrapper">
                {/* Radial Glow Layer */}
                <div className="logo-radial-glow" />

                {/* Floating Logo Mark */}
                <motion.img
                  src="/script-engine-logo.png"
                  alt="Script Engine Official 3D Logo Mark"
                  className="hero-logo-image"
                  animate={{
                    y: [0, -6, 0]
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                  onError={(e) => {
                    e.target.src = '/src/assets/branding/script-engine-logo.png';
                  }}
                />

                {/* Particles Field */}
                <div className="hero-particles">
                  {[...Array(24)].map((_, i) => (
                    <span
                      key={i}
                      className="particle-dot"
                      style={{
                        top: `${10 + Math.random() * 80}%`,
                        left: `${10 + Math.random() * 80}%`,
                        animationDelay: `${Math.random() * 4}s`,
                        animationDuration: `${3 + Math.random() * 4}s`,
                        background: i % 3 === 0 ? '#00E5FF' : i % 3 === 1 ? '#3B82F6' : '#A855F7'
                      }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

