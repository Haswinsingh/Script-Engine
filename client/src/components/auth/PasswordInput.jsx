import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { PremiumInput } from './PremiumInput';

export const PasswordInput = ({
  label = 'Password',
  value,
  onChange,
  placeholder = '••••••••••••',
  error,
  autoComplete = 'current-password',
  name = 'password',
  required = false
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <PremiumInput
      label={label}
      icon={Lock}
      type={showPassword ? 'text' : 'password'}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      error={error}
      autoComplete={autoComplete}
      name={name}
      required={required}
      rightElement={
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          tabIndex={-1}
          style={{
            background: 'none',
            border: 'none',
            outline: 'none',
            color: showPassword ? 'var(--color-cyan)' : 'var(--input-icon)',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'color 180ms ease'
          }}
          onMouseEnter={(e) => {
            if (!showPassword) e.currentTarget.style.color = 'var(--text-main)';
          }}
          onMouseLeave={(e) => {
            if (!showPassword) e.currentTarget.style.color = 'var(--input-icon)';
          }}
          title={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      }
    />
  );
};
