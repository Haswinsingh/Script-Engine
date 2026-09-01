import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

import { AuthCard } from '../components/auth/AuthCard';
import { PremiumInput } from '../components/auth/PremiumInput';
import { PasswordInput } from '../components/auth/PasswordInput';
import { PasswordStrengthMeter } from '../components/auth/PasswordStrengthMeter';
import { AuthButton } from '../components/auth/AuthButton';

export const SignupPage = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

    if (emailError) return;

    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await signup(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');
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
        backgroundColor: '#05060A',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        padding: '24px',
        overflow: 'hidden'
      }}
    >
      {/* Main Glassmorphism Auth Card */}
      <AuthCard
        title="Create Account"
        subtitle="Start writing with SCRIPT ENGINE AI"
      >
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="auth-error-banner"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 16px',
              borderRadius: '12px',
              backgroundColor: 'rgba(244, 63, 94, 0.12)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              color: '#F43F5E',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginBottom: '20px'
            }}
          >
            <AlertCircle size={18} />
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

            {/* Password Match Success Badge */}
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
                  marginTop: '-14px',
                  marginBottom: '16px',
                  fontWeight: 600
                }}
              >
                <CheckCircle2 size={14} />
                <span>Passwords match</span>
              </motion.div>
            )}
          </div>

          <AuthButton loading={loading}>
            Get Started Free
          </AuthButton>
        </form>

        <div
          style={{
            textAlign: 'center',
            marginTop: '24px',
            fontSize: '0.88rem',
            color: '#94A3B8'
          }}
        >
          Already have an account?{' '}
          <Link
            to="/login"
            style={{
              color: '#00E5FF',
              fontWeight: 600,
              textDecoration: 'none',
              marginLeft: '4px'
            }}
            onMouseEnter={(e) => { e.target.style.textDecoration = 'underline'; }}
            onMouseLeave={(e) => { e.target.style.textDecoration = 'none'; }}
          >
            Sign in
          </Link>
        </div>
      </AuthCard>
    </div>
  );
};
