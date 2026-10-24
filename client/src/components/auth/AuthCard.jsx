import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Laptop } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const AuthCard = ({
  children,
  title,
  subtitle,
  logoSrc = '/src/assets/branding/script-engine-logo.png'
}) => {
  const { theme, setTheme, isDark, isLight } = useTheme();

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '460px',
        margin: '0 auto',
        zIndex: 10
      }}
    >
      {/* Top Header Floating Theme Toggle */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          marginBottom: '16px',
          gap: '6px'
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(12px)',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.08)',
            borderRadius: '9999px',
            padding: '3px 4px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
          }}
        >
          <button
            type="button"
            onClick={() => setTheme('light')}
            title="Light Theme"
            style={{
              background: theme === 'light' ? (isDark ? '#1E293B' : '#00E5FF') : 'transparent',
              color: theme === 'light' ? (isDark ? '#F8FAFC' : '#05060A') : (isDark ? '#94A3B8' : '#64748B'),
              border: 'none',
              borderRadius: '9999px',
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 150ms ease'
            }}
          >
            <Sun size={14} />
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            title="Dark Theme"
            style={{
              background: theme === 'dark' ? (isDark ? '#00E5FF' : '#0B1528') : 'transparent',
              color: theme === 'dark' ? (isDark ? '#05060A' : '#F8FAFC') : (isDark ? '#94A3B8' : '#64748B'),
              border: 'none',
              borderRadius: '9999px',
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 150ms ease'
            }}
          >
            <Moon size={14} />
          </button>
          <button
            type="button"
            onClick={() => setTheme('system')}
            title="System Default"
            style={{
              background: theme === 'system' ? (isDark ? '#00E5FF' : '#0B1528') : 'transparent',
              color: theme === 'system' ? (isDark ? '#05060A' : '#F8FAFC') : (isDark ? '#94A3B8' : '#64748B'),
              border: 'none',
              borderRadius: '9999px',
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 150ms ease'
            }}
          >
            <Laptop size={14} />
          </button>
        </div>
      </div>

      {/* Ambient Radial Glow behind the auth card */}
      <div
        style={{
          position: 'absolute',
          top: '-30px',
          left: '-30px',
          right: '-30px',
          bottom: '-30px',
          background: isDark
            ? 'radial-gradient(circle, rgba(0, 229, 255, 0.16) 0%, rgba(124, 58, 237, 0.12) 50%, transparent 75%)'
            : 'radial-gradient(circle, rgba(0, 180, 216, 0.12) 0%, rgba(124, 58, 237, 0.08) 50%, transparent 75%)',
          filter: 'blur(45px)',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: -1
        }}
      />

      {/* Claymorphism Container */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{
          background: 'var(--bg-auth-card)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid var(--border-auth-card)',
          borderRadius: '24px',
          padding: '36px 32px',
          boxShadow: 'var(--shadow-auth-card)'
        }}
      >
        {/* Header Section with Official 3D Logo */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: '14px' }}>
            <div
              style={{
                position: 'absolute',
                inset: -8,
                background: 'radial-gradient(circle, rgba(0,229,255,0.45) 0%, transparent 70%)',
                filter: 'blur(12px)',
                borderRadius: '50%'
              }}
            />
            <img
              src={logoSrc}
              alt="Script Engine"
              style={{
                width: '60px',
                height: '60px',
                objectFit: 'contain',
                position: 'relative',
                zIndex: 2,
                filter: 'drop-shadow(0 4px 16px rgba(0,229,255,0.35))'
              }}
              onError={(e) => {
                e.target.src = '/script-engine-logo.png';
              }}
            />
          </div>

          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              letterSpacing: '-0.025em',
              marginBottom: '6px',
              fontFamily: 'var(--font-heading)',
              color: 'var(--text-main)',
              background: 'linear-gradient(135deg, var(--text-main) 0%, var(--color-cyan) 60%, var(--color-purple) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            {title}
          </h1>

          {subtitle && (
            <p
              style={{
                fontSize: '0.88rem',
                color: 'var(--text-muted)',
                fontWeight: 400,
                lineHeight: 1.5,
                maxWidth: '340px',
                margin: '0 auto'
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {/* Card Body */}
        {children}
      </motion.div>
    </div>
  );
};
