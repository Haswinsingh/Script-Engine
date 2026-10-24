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
    <div className="premium-input-group" style={{ marginBottom: '18px', position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        {/* Floating Label */}
        {label && (
          <label
            className={`premium-input-label ${isFocused || hasValue ? 'floating' : ''}`}
            style={{
              position: 'absolute',
              left: Icon ? '42px' : '16px',
              top: isFocused || hasValue ? '-9px' : '16px',
              fontSize: isFocused || hasValue ? '0.72rem' : '0.88rem',
              fontWeight: 600,
              color: error
                ? '#F43F5E'
                : isFocused
                ? 'var(--label-text-focus)'
                : 'var(--label-text)',
              backgroundColor: isFocused || hasValue
                ? 'var(--label-bg-floating)'
                : 'transparent',
              padding: isFocused || hasValue ? '0 8px' : '0',
              borderRadius: '6px',
              border: isFocused || hasValue
                ? '1px solid var(--label-border-floating)'
                : 'none',
              boxShadow: isFocused || hasValue
                ? '0 2px 6px rgba(0,0,0,0.1)'
                : 'none',
              transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
              pointerEvents: 'none',
              zIndex: 3
            }}
          >
            {label} {required && <span style={{ color: 'var(--color-cyan)' }}>*</span>}
          </label>
        )}

        {/* Input Wrapper */}
        <div
          className="premium-input-wrapper"
          style={{
            display: 'flex',
            alignItems: 'center',
            height: '50px',
            backgroundColor: isFocused ? 'var(--input-bg-focus)' : 'var(--input-bg)',
            border: error
              ? '1px solid rgba(244, 63, 94, 0.8)'
              : isFocused
              ? '1px solid var(--input-border-focus)'
              : '1px solid var(--input-border)',
            borderRadius: '12px',
            padding: '0 16px',
            transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: error
              ? '0 0 0 3px rgba(244, 63, 94, 0.15)'
              : isFocused
              ? 'var(--input-shadow-focus)'
              : 'var(--input-shadow)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)'
          }}
        >
          {/* Left Icon */}
          {Icon && (
            <Icon
              size={18}
              style={{
                color: error
                  ? '#F43F5E'
                  : isFocused
                  ? 'var(--input-icon-focus)'
                  : 'var(--input-icon)',
                marginRight: '12px',
                transition: 'color 200ms ease',
                flexShrink: 0
              }}
            />
          )}

          {/* Native Input */}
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
            className="premium-native-input"
            style={{
              width: '100%',
              height: '100%',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--input-text)',
              fontSize: '0.92rem',
              fontWeight: 500,
              fontFamily: 'var(--font-sans)',
              caretColor: 'var(--input-text)'
            }}
          />

          {/* Right Action Element */}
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
            marginTop: '5px',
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
