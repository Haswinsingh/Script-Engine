import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  BarChart3,
  Mic,
  Clapperboard,
  ArrowLeft,
  Wand2,
  Cpu,
  Layers
} from 'lucide-react';

export const AIStudioPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleDismiss = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate(user ? '/dashboard' : '/');
    }
  };

  const featureCards = [
    {
      icon: BarChart3,
      title: 'AI Script Analysis',
      description: 'Analyze pacing, structure, character arcs, and screenplay coverage.',
      color: '#00E5FF',
      glow: 'rgba(0, 229, 255, 0.15)',
      borderColor: 'rgba(0, 229, 255, 0.3)'
    },
    {
      icon: Mic,
      title: 'Character Voice Studio',
      description: 'Create and rehearse character dialogue with AI-generated voices.',
      color: '#A855F7',
      glow: 'rgba(168, 85, 247, 0.15)',
      borderColor: 'rgba(168, 85, 247, 0.3)'
    },
    {
      icon: Clapperboard,
      title: 'Scene & Shot Generator',
      description: 'Transform screenplay scenes into visual shot and production concepts.',
      color: '#3B82F6',
      glow: 'rgba(59, 130, 246, 0.15)',
      borderColor: 'rgba(59, 130, 246, 0.3)'
    }
  ];

  return (
    <div className="studio-app-root" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-deep-black)' }}>
      <Navbar />

      <div style={{ display: 'flex', flex: 1, position: 'relative', overflow: 'hidden' }}>
        {user && <Sidebar />}

        <main
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 24px',
            position: 'relative',
            overflowY: 'auto',
            minHeight: 'calc(100vh - 72px)'
          }}
        >
          {/* Ambient Glowing Background Orbs */}
          <div
            style={{
              position: 'absolute',
              top: '15%',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '600px',
              height: '400px',
              background: 'radial-gradient(circle, rgba(0, 229, 255, 0.12) 0%, rgba(124, 58, 237, 0.08) 50%, transparent 80%)',
              filter: 'blur(80px)',
              pointerEvents: 'none',
              zIndex: 0
            }}
          />

          <div
            style={{
              position: 'absolute',
              bottom: '10%',
              right: '15%',
              width: '450px',
              height: '350px',
              background: 'radial-gradient(circle, rgba(168, 85, 247, 0.1) 0%, rgba(59, 130, 246, 0.06) 60%, transparent 80%)',
              filter: 'blur(90px)',
              pointerEvents: 'none',
              zIndex: 0
            }}
          />

          {/* Centered Main Content Wrapper */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'relative',
              zIndex: 1,
              maxWidth: '920px',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              margin: 'auto 0'
            }}
          >
            {/* Animated Glowing AI Element */}
            <motion.div
              animate={{
                y: [-6, 6, -6],
                rotate: [0, 2, -2, 0]
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              style={{
                position: 'relative',
                marginBottom: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {/* Outer Glow Halo */}
              <div
                style={{
                  position: 'absolute',
                  inset: -12,
                  borderRadius: '30px',
                  background: 'radial-gradient(circle, rgba(0, 229, 255, 0.4) 0%, rgba(168, 85, 247, 0.3) 60%, transparent 100%)',
                  filter: 'blur(16px)',
                  opacity: 0.8
                }}
              />

              {/* Glowing Icon Badge */}
              <div
                style={{
                  position: 'relative',
                  width: 80,
                  height: 80,
                  borderRadius: 24,
                  background: 'linear-gradient(145deg, rgba(16, 26, 48, 0.92) 0%, rgba(9, 15, 30, 0.98) 100%)',
                  border: '1px solid rgba(0, 229, 255, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 14px 34px rgba(0, 0, 0, 0.65), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.25), inset 0 -2px 4px rgba(0, 0, 0, 0.4)'
                }}
              >
                <Sparkles size={38} color="#00E5FF" />
              </div>
            </motion.div>

            {/* Feature Pill Tag */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '7px 18px',
                borderRadius: 9999,
                background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.14) 0%, rgba(124, 58, 237, 0.18) 100%)',
                border: '1px solid rgba(0, 229, 255, 0.35)',
                color: '#00E5FF',
                fontSize: '0.8rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                marginBottom: 16,
                textTransform: 'uppercase',
                boxShadow: '0 4px 14px -2px rgba(0, 229, 255, 0.2), inset 0 1px 1px 0 rgba(255, 255, 255, 0.25)'
              }}
            >
              <Wand2 size={14} />
              <span>Next-Generation Suite</span>
            </motion.div>

            {/* Main Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2.2rem, 5vw, 3.4rem)',
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                color: '#F8FAFC',
                marginBottom: 16,
                maxWidth: '750px'
              }}
            >
              AI Studio is <span className="glow-text-gradient">Coming Soon</span>
            </motion.h1>

            {/* Supporting Text */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              style={{
                color: '#94A3B8',
                fontSize: 'clamp(1rem, 2vw, 1.18rem)',
                lineHeight: 1.6,
                maxWidth: '640px',
                marginBottom: 44
              }}
            >
              We’re building powerful AI tools to help screenwriters bring characters, scenes, and stories to life.
            </motion.p>

            {/* 3 Feature Cards Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 20,
                width: '100%',
                marginBottom: 44
              }}
            >
              {featureCards.map((card, idx) => {
                const IconComponent = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.25 + idx * 0.1 }}
                    whileHover={{ y: -6, transition: { duration: 0.2 } }}
                    style={{
                      background: 'linear-gradient(145deg, rgba(16, 26, 48, 0.8) 0%, rgba(9, 15, 30, 0.92) 100%)',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      border: `1px solid ${card.borderColor}`,
                      borderRadius: 20,
                      padding: 28,
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 16,
                      boxShadow: '0 12px 28px -4px rgba(0, 0, 0, 0.6), inset 0 1.5px 1.5px 0 rgba(255, 255, 255, 0.12), inset 0 -2px 4px 0 rgba(0, 0, 0, 0.45)',
                      cursor: 'default',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    {/* Subtle Internal Glow */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: '120px',
                        height: '120px',
                        background: `radial-gradient(circle, ${card.glow} 0%, transparent 70%)`,
                        pointerEvents: 'none'
                      }}
                    />

                    {/* Card Icon */}
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 14,
                        background: card.glow,
                        border: `1px solid ${card.borderColor}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <IconComponent size={24} color={card.color} />
                    </div>

                    {/* Card Title & Description */}
                    <div>
                      <h3
                        style={{
                          fontSize: '1.15rem',
                          fontWeight: 700,
                          color: '#F8FAFC',
                          marginBottom: 8,
                          fontFamily: 'var(--font-heading)'
                        }}
                      >
                        {card.title}
                      </h3>
                      <p
                        style={{
                          fontSize: '0.88rem',
                          color: '#94A3B8',
                          lineHeight: 1.55
                        }}
                      >
                        {card.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Glowing Gradient CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.55 }}
            >
              <button
                onClick={handleDismiss}
                className="cta-btn primary-gradient"
                style={{
                  padding: '14px 36px',
                  fontSize: '1rem',
                  fontWeight: 700,
                  borderRadius: 14,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  boxShadow: '0 8px 30px rgba(0, 229, 255, 0.35)',
                  border: '1px solid rgba(0, 229, 255, 0.5)'
                }}
              >
                <span>Got It — Can’t Wait!</span>
              </button>
            </motion.div>
          </motion.div>
        </main>
      </div>
    </div>
  );
};
