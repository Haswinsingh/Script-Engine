import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Mail, AlertCircle, Check } from 'lucide-react';
import { motion } from 'framer-motion';

import { AuthCard } from '../components/auth/AuthCard';
import { PremiumInput } from '../components/auth/PremiumInput';
import { PasswordInput } from '../components/auth/PasswordInput';
import { AuthButton } from '../components/auth/AuthButton';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isDark } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = (val) => {
    setEmail(val);
    if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setEmailError('Email address is required');
      return;
    }

    if (emailError) return;

    if (!password) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);

    try {
      await login(email, password, rememberMe);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email address or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-root"
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: 'var(--bg-page)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        padding: '24px 16px',
        overflow: 'hidden',
        transition: 'background-color 200ms ease'
      }}
    >
      <AuthCard
        title="Welcome Back"
        subtitle="Sign in to your Script Engine creative workspace"
      >
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="auth-error-banner"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 16px',
              borderRadius: '12px',
              backgroundColor: 'rgba(244, 63, 94, 0.12)',
              border: '1px solid rgba(244, 63, 94, 0.35)',
              color: '#F43F5E',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginBottom: '20px'
            }}
          >
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <PremiumInput
            label="Email Address"
            icon={Mail}
            type="email"
            value={email}
            onChange={(e) => validateEmail(e.target.value)}
            placeholder="alex@scriptengine.ai"
            error={emailError}
            autoComplete="email"
            name="email"
            required
          />

          <PasswordInput
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            autoComplete="current-password"
            name="password"
            required
          />

          {/* Remember Me and Forgot Password Controls */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '-4px',
              marginBottom: '20px',
              fontSize: '0.82rem'
            }}
          >
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                userSelect: 'none',
                color: 'var(--text-muted)',
                fontWeight: 500
              }}
            >
              <div
                onClick={() => setRememberMe(!rememberMe)}
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '5px',
                  border: rememberMe
                    ? '1px solid var(--checkbox-checked-border)'
                    : '1px solid var(--checkbox-border)',
                  backgroundColor: rememberMe
                    ? 'var(--checkbox-checked-bg)'
                    : 'var(--checkbox-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 150ms ease'
                }}
              >
                {rememberMe && <Check size={12} color="var(--checkbox-checked-icon)" strokeWidth={3} />}
              </div>
              <span>Remember me</span>
            </label>

            <Link
              to="/forgot-password"
              style={{
                color: 'var(--color-cyan)',
                fontWeight: 600,
                textDecoration: 'none',
                transition: 'opacity 150ms ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
              onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
            >
              Forgot password?
            </Link>
          </div>

          <AuthButton loading={loading} disabled={loading}>
            Sign In to Studio
          </AuthButton>
        </form>

        {/* Real Google and Facebook OAuth Integrations */}
        <SocialAuthButtons
          isSignUp={false}
          onError={(msg) => setError(msg)}
          onSuccess={() => navigate('/dashboard')}
        />

        {/* Create Account Link */}
        <div
          style={{
            textAlign: 'center',
            marginTop: '20px',
            fontSize: '0.88rem',
            color: 'var(--text-muted)'
          }}
        >
          Don't have an account?{' '}
          <Link
            to="/signup"
            style={{
              color: 'var(--color-cyan)',
              fontWeight: 600,
              textDecoration: 'none',
              marginLeft: '4px'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
            onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
          >
            Create account
          </Link>
        </div>
      </AuthCard>
    </div>
  );
};
