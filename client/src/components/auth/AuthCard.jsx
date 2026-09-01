import React from 'react';
import { motion } from 'framer-motion';

export const AuthCard = ({ children, title, subtitle, logoSrc = '/script-engine-logo.png' }) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '440px',
        margin: '0 auto',
        zIndex: 10
      }}
    >
      {/* Ambient Radial Glow behind the auth card */}
      <div
        style={{
          position: 'absolute',
          top: '-40px',
          left: '-40px',
          right: '-40px',
          bottom: '-40px',
          background: 'radial-gradient(circle, rgba(0, 229, 255, 0.15) 0%, rgba(124, 58, 237, 0.12) 50%, transparent 75%)',
          filter: 'blur(40px)',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: -1
        }}
      />

      {/* Glassmorphism Control Panel Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          backgroundColor: 'rgba(8, 12, 25, 0.82)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid rgba(255, 255, 255, 0.10)',
          borderRadius: '24px',
          padding: '40px 36px',
          boxShadow: '0 25px 80px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12)'
        }}
      >
        {/* Header Section with Official 3D Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: '16px' }}>
            {/* Soft logo glow */}
            <div
              style={{
                position: 'absolute',
                inset: -10,
                background: 'radial-gradient(circle, rgba(0,229,255,0.4) 0%, transparent 70%)',
                filter: 'blur(14px)',
                borderRadius: '50%'
              }}
            />
            <img
              src={logoSrc}
              alt="Script Engine Logo"
              style={{
                width: '64px',
                height: '64px',
                objectFit: 'contain',
                position: 'relative',
                zIndex: 2,
                filter: 'drop-shadow(0 4px 16px rgba(0,229,255,0.3))'
              }}
              onError={(e) => {
                e.target.src = '/src/assets/branding/script-engine-logo.png';
              }}
            />
          </div>

          <h2
            className="glow-text-gradient"
            style={{
              fontSize: '1.8rem',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              marginBottom: '6px',
              fontFamily: 'Outfit, sans-serif'
            }}
          >
            {title}
          </h2>

          {subtitle && (
            <p style={{ fontSize: '0.88rem', color: '#94A3B8', fontWeight: 400 }}>
              {subtitle}
            </p>
          )}
        </div>

        {/* Card Body / Form */}
        {children}
      </motion.div>
    </div>
  );
};
