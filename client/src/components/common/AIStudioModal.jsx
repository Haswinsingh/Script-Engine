import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Wand2, Rocket, CheckCircle2 } from 'lucide-react';

export const AIStudioModal = ({ isOpen, onClose }) => {
  // Esc key listener to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="modal-backdrop"
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(3, 6, 15, 0.78)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <motion.div
            className="ai-studio-modal-content"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 460,
              maxHeight: 'calc(100dvh - 40px)',
              overflowY: 'auto',
              background: 'linear-gradient(145deg, rgba(11, 21, 40, 0.96) 0%, rgba(6, 12, 24, 0.98) 100%)',
              border: '1px solid rgba(0, 229, 255, 0.25)',
              borderRadius: 20,
              padding: '32px 28px 28px 28px',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(0, 229, 255, 0.12)',
              color: '#F8FAFC',
              boxSizing: 'border-box'
            }}
          >
            {/* Top decorative glow lines */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: 'linear-gradient(90deg, transparent, #00E5FF, #8B5CF6, transparent)',
              }}
            />

            {/* Close Icon Button */}
            <button
              onClick={onClose}
              aria-label="Close modal"
              style={{
                position: 'absolute',
                top: 18,
                right: 18,
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '50%',
                width: 34,
                height: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#94A3B8',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#F8FAFC';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                e.currentTarget.style.borderColor = 'rgba(0, 229, 255, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#94A3B8';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
              }}
            >
              <X size={18} />
            </button>

            {/* Icon Header */}
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.15) 0%, rgba(139, 92, 246, 0.2) 100%)',
                border: '1px solid rgba(0, 229, 255, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
                boxShadow: '0 0 20px rgba(0, 229, 255, 0.2)',
              }}
            >
              <Sparkles size={28} color="#00E5FF" />
            </div>

            {/* Pill Tag */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 12px',
                borderRadius: 9999,
                background: 'rgba(0, 229, 255, 0.1)',
                border: '1px solid rgba(0, 229, 255, 0.3)',
                color: '#00E5FF',
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.05em',
                marginBottom: 12,
                textTransform: 'uppercase',
              }}
            >
              <Wand2 size={12} />
              <span>Next-Gen Suite</span>
            </div>

            {/* Modal Title */}
            <h2
              style={{
                fontSize: '1.45rem',
                fontWeight: 800,
                fontFamily: "'Outfit', sans-serif",
                marginBottom: 12,
                color: '#F8FAFC',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              AI Studio — Coming Soon 🚀
            </h2>

            {/* Short Description */}
            <p
              style={{
                color: '#94A3B8',
                fontSize: '0.92rem',
                lineHeight: 1.6,
                marginBottom: 22,
              }}
            >
              We are crafting an all-in-one AI screenplay workspace. Soon, you'll be able to generate character dialogue variations, perform automated script breakdown, and run real-time voice table reads right inside Script Engine.
            </p>

            {/* Key Features List */}
            <div
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 14,
                padding: '14px 16px',
                marginBottom: 24,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                fontSize: '0.84rem',
                color: '#CBD5E1',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={15} color="#00E5FF" />
                <span>AI Script Coverage & Pacing Analytics</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={15} color="#00E5FF" />
                <span>Character Persona Voice Rehearsals</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={15} color="#00E5FF" />
                <span>Automated Scene & Shot List Generator</span>
              </div>
            </div>

            {/* Action Footer */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={onClose}
                className="cta-btn primary-gradient"
                style={{ width: '100%', justifyContent: 'center', padding: '12px 20px', borderRadius: 12 }}
              >
                Got It, Can't Wait!
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
