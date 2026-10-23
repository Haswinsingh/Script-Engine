import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2 } from 'lucide-react';

export const AuthButton = ({
  children,
  loading = false,
  disabled = false,
  type = 'submit',
  onClick
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileTap={{ scale: 0.98, y: 1 }}
      style={{
        width: '100%',
        height: '52px',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.18)',
        background: 'linear-gradient(135deg, #00E5FF 0%, #2196FF 50%, #7C3AED 100%)',
        color: '#FFFFFF',
        fontSize: '0.98rem',
        fontWeight: 600,
        fontFamily: 'var(--font-sans)',
        letterSpacing: '0.02em',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.7 : 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        boxShadow: isHovered
          ? '0 14px 32px -4px rgba(0, 229, 255, 0.45), 0 4px 12px rgba(124, 58, 237, 0.3), inset 0 1px 1px 0 rgba(255, 255, 255, 0.55), inset 0 -2px 4px 0 rgba(0, 0, 0, 0.35)'
          : '0 8px 22px -4px rgba(0, 229, 255, 0.32), 0 2px 8px rgba(124, 58, 237, 0.2), inset 0 1px 1px 0 rgba(255, 255, 255, 0.45), inset 0 -2px 4px 0 rgba(0, 0, 0, 0.35)',
        transition: 'box-shadow 250ms ease, filter 200ms ease, transform 150ms ease',
        filter: isHovered ? 'brightness(1.08)' : 'brightness(1)',
        marginTop: '8px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {loading ? (
        <>
          <Loader2 size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
          <span>Processing...</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          <motion.span
            animate={{ x: isHovered ? 4 : 0 }}
            transition={{ duration: 0.2 }}
            style={{ display: 'flex', alignItems: 'center' }}
          >
            <ArrowRight size={18} />
          </motion.span>
        </>
      )}
    </motion.button>
  );
};
