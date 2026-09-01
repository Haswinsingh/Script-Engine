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
      whileTap={{ scale: 0.98 }}
      style={{
        width: '100%',
        height: '54px',
        borderRadius: '12px',
        border: 'none',
        background: 'linear-gradient(90deg, #7C3AED 0%, #3B82F6 50%, #00E5FF 100%)',
        color: '#FFFFFF',
        fontSize: '0.98rem',
        fontWeight: 700,
        fontFamily: 'Inter, sans-serif',
        letterSpacing: '0.02em',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.7 : 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        boxShadow: isHovered
          ? '0 12px 35px rgba(0, 229, 255, 0.35)'
          : '0 8px 25px rgba(0, 229, 255, 0.2)',
        transition: 'box-shadow 300ms ease, filter 200ms ease',
        filter: isHovered ? 'brightness(1.1)' : 'brightness(1)',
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
