import React from 'react';
import { motion } from 'framer-motion';

export const PasswordStrengthMeter = ({ password }) => {
  if (!password) return null;

  const calculateStrength = (pass) => {
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 10) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass) || /[A-Z]/.test(pass)) score++;
    return score;
  };

  const score = calculateStrength(password);

  let label = 'Weak';
  let color = '#F43F5E';
  let percent = '33%';

  if (score >= 3) {
    label = 'Strong';
    color = '#00E5FF';
    percent = '100%';
  } else if (score >= 2) {
    label = 'Medium';
    color = '#F59E0B';
    percent = '66%';
  }

  return (
    <div style={{ marginTop: '-10px', marginBottom: '18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 500 }}>
          Password strength
        </span>
        <span style={{ fontSize: '0.72rem', color: color, fontWeight: 700, letterSpacing: '0.02em' }}>
          {label}
        </span>
      </div>

      <div
        style={{
          width: '100%',
          height: '4px',
          backgroundColor: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '999px',
          overflow: 'hidden'
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: percent, backgroundColor: color }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          style={{ height: '100%', borderRadius: '999px' }}
        />
      </div>
    </div>
  );
};
