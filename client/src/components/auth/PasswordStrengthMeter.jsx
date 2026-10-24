import React from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const PasswordStrengthMeter = ({ password }) => {
  const { isDark } = useTheme();

  if (!password) return null;

  const checks = [
    { label: '8+ chars', valid: password.length >= 8 },
    { label: 'Uppercase', valid: /[A-Z]/.test(password) },
    { label: 'Lowercase', valid: /[a-z]/.test(password) },
    { label: 'Number or Symbol', valid: /[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password) }
  ];

  const validCount = checks.filter((c) => c.valid).length;

  let label = 'Weak';
  let color = '#F43F5E';
  let percent = '25%';

  if (validCount === 4) {
    label = 'Strong';
    color = '#10B981'; // Emerald
    percent = '100%';
  } else if (validCount === 3) {
    label = 'Good';
    color = '#00E5FF'; // Cyan
    percent = '75%';
  } else if (validCount === 2) {
    label = 'Fair';
    color = '#F59E0B'; // Amber
    percent = '50%';
  }

  return (
    <div style={{ marginTop: '-8px', marginBottom: '18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 500 }}>
          Password strength
        </span>
        <span style={{ fontSize: '0.75rem', color: color, fontWeight: 700, letterSpacing: '0.02em' }}>
          {label}
        </span>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          width: '100%',
          height: '4px',
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
          borderRadius: '999px',
          overflow: 'hidden',
          marginBottom: '10px'
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: percent, backgroundColor: color }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          style={{ height: '100%', borderRadius: '999px' }}
        />
      </div>

      {/* Requirement Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {checks.map((check, idx) => (
          <span
            key={idx}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.7rem',
              fontWeight: 500,
              padding: '2px 8px',
              borderRadius: '6px',
              backgroundColor: check.valid
                ? isDark
                  ? 'rgba(16, 185, 129, 0.15)'
                  : 'rgba(16, 185, 129, 0.12)'
                : isDark
                ? 'rgba(255, 255, 255, 0.05)'
                : 'rgba(0, 0, 0, 0.04)',
              color: check.valid
                ? '#10B981'
                : isDark
                ? '#64748B'
                : '#94A3B8',
              border: check.valid
                ? '1px solid rgba(16, 185, 129, 0.3)'
                : '1px solid transparent',
              transition: 'all 150ms ease'
            }}
          >
            {check.valid ? <Check size={10} /> : <X size={10} />}
            {check.label}
          </span>
        ))}
      </div>
    </div>
  );
};
