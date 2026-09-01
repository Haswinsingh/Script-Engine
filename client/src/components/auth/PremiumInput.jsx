import React, { useState } from 'react';
import { motion } from 'framer-motion';

export const PremiumInput = ({
  label,
  icon: Icon,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  autoComplete,
  name,
  required = false,
  rightElement = null
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value && value.length > 0;

  return (
    <div className="premium-input-group" style={{ marginBottom: '20px', position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        {/* Label */}
        {label && (
          <label
            className={`premium-input-label ${isFocused || hasValue ? 'floating' : ''}`}
            style={{
              position: 'absolute',
              left: Icon ? '44px' : '16px',
              top: isFocused || hasValue ? '-9px' : '16px',
              fontSize: isFocused || hasValue ? '0.72rem' : '0.9rem',
              fontWeight: 600,
              color: error ? '#F43F5E' : isFocused ? '#00E5FF' : '#94A3B8',
              backgroundColor: isFocused || hasValue ? '#0A0D18' : 'transparent',
              padding: isFocused || hasValue ? '0 6px' : '0',
              borderRadius: '4px',
              transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
              pointerEvents: 'none',
              zIndex: 3
            }}
          >
            {label} {required && <span style={{ color: '#00E5FF' }}>*</span>}
          </label>
        )}

        {/* Input Wrapper */}
        <div
          className="premium-input-wrapper"
          style={{
            display: 'flex',
            alignItems: 'center',
            height: '54px',
            backgroundColor: 'rgba(255, 255, 255, 0.035)',
            border: error
              ? '1px solid rgba(244, 63, 94, 0.6)'
              : isFocused
              ? '1px solid rgba(0, 229, 255, 0.6)'
              : '1px solid rgba(255, 255, 255, 0.10)',
            borderRadius: '12px',
            padding: '0 16px',
            transition: 'all 200ms ease',
            boxShadow: isFocused
              ? '0 0 0 3px rgba(0, 229, 255, 0.12), 0 0 25px rgba(0, 229, 255, 0.12)'
              : 'none',
            backdropFilter: 'blur(12px)'
          }}
        >
          {/* Left Icon */}
          {Icon && (
            <Icon
              size={18}
              style={{
                color: error ? '#F43F5E' : isFocused ? '#00E5FF' : '#64748B',
                marginRight: '12px',
                transition: 'color 200ms ease',
                flexShrink: 0
              }}
            />
          )}

          {/* Actual HTML Input */}
          <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={isFocused ? placeholder : ''}
            autoComplete={autoComplete}
            required={required}
            style={{
              width: '100%',
              height: '100%',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#F8FAFC',
              fontSize: '0.95rem',
              fontWeight: 500,
              fontFamily: 'Inter, sans-serif'
            }}
          />

          {/* Right Action Element (e.g. Show/Hide Password Eye Button) */}
          {rightElement && (
            <div style={{ marginLeft: '10px', display: 'flex', alignItems: 'center' }}>
              {rightElement}
            </div>
          )}
        </div>
      </div>

      {/* Inline Validation Error Message */}
      {error && (
        <motion.span
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            display: 'block',
            fontSize: '0.75rem',
            color: '#F43F5E',
            marginTop: '6px',
            marginLeft: '4px',
            fontWeight: 500
          }}
        >
          {error}
        </motion.span>
      )}
    </div>
  );
};
