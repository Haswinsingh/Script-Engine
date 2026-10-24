import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { User, Mail, AlertCircle, CheckCircle2, Check } from 'lucide-react';
import { motion } from 'framer-motion';

import { AuthCard } from '../components/auth/AuthCard';
import { PremiumInput } from '../components/auth/PremiumInput';
import { PasswordInput } from '../components/auth/PasswordInput';
import { PasswordStrengthMeter } from '../components/auth/PasswordStrengthMeter';
import { AuthButton } from '../components/auth/AuthButton';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';

export const SignupPage = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const { isDark } = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = (val) => {
    setEmail(val);
    if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setEmailError('Please enter a valid email address.');
    } else {
      setEmailError('');
    }
  };

  const getConfirmPasswordError = () => {
    if (confirmPassword && password !== confirmPassword) {
      return "Passwords don't match";
    }
    return '';
  };

  const isPasswordMatch = confirmPassword && password && password === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your full name');
      return;
    }

    if (!email) {
      setEmailError('Email address is required');
      return;
    }

    if (emailError) return;

    if (!password) {
      setError('Please create a password');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    if (!agreeTerms) {
      setError('Please agree to the Terms of Service and Privacy Policy to continue');
      return;
    }

    setLoading(true);

    try {
      await signup(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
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
        title="Create Account"
        subtitle="Start writing and producing with Script Engine AI"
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
            label="Full Name"
            icon={User}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            autoComplete="name"
            name="name"
            required
          />

          <PremiumInput
            label="Email Address"
            icon={Mail}
            type="email"
            value={email}
            onChange={(e) => validateEmail(e.target.value)}
            placeholder="alex@studio.com"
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
            autoComplete="new-password"
            name="password"
            required
          />

          {/* Password Strength Meter */}
          <PasswordStrengthMeter password={password} />

          <div style={{ position: 'relative' }}>
            <PasswordInput
              label="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••••••"
              error={getConfirmPasswordError()}
              autoComplete="new-password"
              name="confirmPassword"
              required
            />

            {/* Password Match Confirmation Pill */}
            {isPasswordMatch && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.75rem',
                  color: '#10B981',
                  marginTop: '-12px',
                  marginBottom: '14px',
                  fontWeight: 600
                }}
              >
                <CheckCircle2 size={14} />
                <span>Passwords match</span>
              </motion.div>
            )}
          </div>

          {/* Terms & Privacy Acknowledgement */}
          <div style={{ marginBottom: '20px' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                cursor: 'pointer',
                userSelect: 'none',
                color: 'var(--text-muted)',
                fontSize: '0.8rem',
                lineHeight: 1.4
              }}
            >
              <div
                onClick={() => setAgreeTerms(!agreeTerms)}
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '5px',
                  border: agreeTerms
                    ? '1px solid var(--checkbox-checked-border)'
                    : '1px solid var(--checkbox-border)',
                  backgroundColor: agreeTerms
                    ? 'var(--checkbox-checked-bg)'
                    : 'var(--checkbox-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: '1px',
                  flexShrink: 0,
                  transition: 'all 150ms ease'
                }}
              >
                {agreeTerms && <Check size={12} color="var(--checkbox-checked-icon)" strokeWidth={3} />}
              </div>
              <span>
                I agree to the{' '}
                <a
                  href="#terms"
                  onClick={(e) => e.preventDefault()}
                  style={{ color: 'var(--color-cyan)', textDecoration: 'underline' }}
                >
                  Terms of Service
                </a>{' '}
                and{' '}
                <a
                  href="#privacy"
                  onClick={(e) => e.preventDefault()}
                  style={{ color: 'var(--color-cyan)', textDecoration: 'underline' }}
                >
                  Privacy Policy
                </a>.
              </span>
            </label>
          </div>

          <AuthButton loading={loading} disabled={loading}>
            Create Workspace Account
          </AuthButton>
        </form>

        {/* Real Google and Facebook Registration Options */}
        <SocialAuthButtons
          isSignUp={true}
          onError={(msg) => setError(msg)}
          onSuccess={() => navigate('/dashboard')}
        />

        {/* Existing Account Sign-In Link */}
        <div
          style={{
            textAlign: 'center',
            marginTop: '20px',
            fontSize: '0.88rem',
            color: 'var(--text-muted)'
          }}
        >
          Already have an account?{' '}
          <Link
            to="/login"
            style={{
              color: 'var(--color-cyan)',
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
      </AuthCard>
    </div>
  );
};
