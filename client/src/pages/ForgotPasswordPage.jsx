import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import { AuthCard } from '../components/auth/AuthCard';
import { PremiumInput } from '../components/auth/PremiumInput';
import { AuthButton } from '../components/auth/AuthButton';

export const ForgotPasswordPage = () => {
  const { forgotPassword } = useAuth();
  const { isDark } = useTheme();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resetUrl, setResetUrl] = useState('');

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

    setLoading(true);

    try {
      const res = await forgotPassword(email);
      setSubmitted(true);
      if (res && res.resetUrl) {
        setResetUrl(res.resetUrl);
      }
    } catch (err) {
      setError(err.message || 'Unable to process password reset request. Please try again.');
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
        title="Reset Password"
        subtitle="Enter your account email to receive recovery instructions"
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

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: 'center', padding: '12px 0' }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
                color: '#10B981'
              }}
            >
              <CheckCircle2 size={36} />
            </div>

            <h3
              style={{
                fontSize: '1.25rem',
                fontWeight: 700,
                color: isDark ? '#F8FAFC' : '#0F172A',
                marginBottom: '8px'
              }}
            >
              Check Your Inbox
            </h3>

            <p
              style={{
                fontSize: '0.88rem',
                color: isDark ? '#94A3B8' : '#64748B',
                lineHeight: 1.5,
                marginBottom: '24px'
              }}
            >
              We have dispatched password recovery instructions to{' '}
              <strong style={{ color: isDark ? '#00E5FF' : '#0284C7' }}>{email}</strong>.
            </p>

            {resetUrl && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: isDark ? 'rgba(0, 229, 255, 0.08)' : 'rgba(2, 132, 199, 0.08)',
                  border: isDark ? '1px solid rgba(0, 229, 255, 0.2)' : '1px solid rgba(2, 132, 199, 0.2)',
                  marginBottom: '24px',
                  textAlign: 'left'
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: isDark ? '#00E5FF' : '#0284C7', marginBottom: '4px' }}>
                  DEVELOPMENT DIRECT LINK:
                </div>
                <Link
                  to={resetUrl}
                  style={{
                    fontSize: '0.82rem',
                    color: isDark ? '#38BDF8' : '#0369A1',
                    wordBreak: 'break-all',
                    textDecoration: 'underline'
                  }}
                >
                  {resetUrl}
                </Link>
              </div>
            )}

            <Link
              to="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                color: isDark ? '#00E5FF' : '#0284C7',
                fontSize: '0.88rem',
                fontWeight: 600,
                textDecoration: 'none'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Sign In</span>
            </Link>
          </motion.div>
        ) : (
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

            <AuthButton loading={loading} disabled={loading}>
              Send Recovery Link
            </AuthButton>

            <div
              style={{
                textAlign: 'center',
                marginTop: '20px',
                fontSize: '0.88rem',
                color: isDark ? '#94A3B8' : '#64748B'
              }}
            >
              Remember your password?{' '}
              <Link
                to="/login"
                style={{
                  color: isDark ? '#00E5FF' : '#0284C7',
                  fontWeight: 600,
                  textDecoration: 'none',
                  marginLeft: '4px'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
              >
                Sign in
              </Link>
            </div>
          </form>
        )}
      </AuthCard>
    </div>
  );
};
