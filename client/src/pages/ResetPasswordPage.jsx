import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import { AuthCard } from '../components/auth/AuthCard';
import { PasswordInput } from '../components/auth/PasswordInput';
import { PasswordStrengthMeter } from '../components/auth/PasswordStrengthMeter';
import { AuthButton } from '../components/auth/AuthButton';

export const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const { isDark } = useTheme();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const getConfirmPasswordError = () => {
    if (confirmPassword && password !== confirmPassword) {
      return "Passwords don't match";
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Password reset token is missing from the URL.');
      return;
    }

    if (!password) {
      setError('Please enter a new password');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await resetPassword(token, password);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Password reset failed. The link may have expired.');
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
        title="Set New Password"
        subtitle="Choose a secure new password for your workspace account"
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

        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: 'center', padding: '16px 0' }}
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
              Password Reset Complete
            </h3>

            <p
              style={{
                fontSize: '0.88rem',
                color: isDark ? '#94A3B8' : '#64748B',
                lineHeight: 1.5,
                marginBottom: '24px'
              }}
            >
              Your password has been securely updated. You can now log in to your studio workspace.
            </p>

            <button
              type="button"
              onClick={() => navigate('/login')}
              style={{
                width: '100%',
                height: '50px',
                borderRadius: '12px',
                border: 'none',
                background: 'linear-gradient(135deg, #00E5FF 0%, #2196FF 100%)',
                color: '#05060A',
                fontSize: '0.95rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 8px 20px rgba(0, 229, 255, 0.3)'
              }}
            >
              <span>Continue to Sign In</span>
              <ArrowRight size={18} />
            </button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <PasswordInput
              label="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              autoComplete="new-password"
              name="newPassword"
              required
            />

            <PasswordStrengthMeter password={password} />

            <PasswordInput
              label="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••••••"
              error={getConfirmPasswordError()}
              autoComplete="new-password"
              name="confirmPassword"
              required
            />

            <AuthButton loading={loading} disabled={loading}>
              Update Password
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
