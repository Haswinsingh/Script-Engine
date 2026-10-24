import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Mail, ArrowRight, RefreshCw, KeyRound } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import { AuthCard } from '../components/auth/AuthCard';
import { PremiumInput } from '../components/auth/PremiumInput';
import { AuthButton } from '../components/auth/AuthButton';

export const VerifyEmailPage = () => {
  const { token: urlToken } = useParams();
  const navigate = useNavigate();
  const { verifyEmail, sendVerificationEmail, user } = useAuth();
  const { isDark } = useTheme();

  const [inputToken, setInputToken] = useState(urlToken || '');
  const [resendEmail, setResendEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(Boolean(urlToken));
  const [resendLoading, setResendLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  // Auto-verify if token is in the route URL
  useEffect(() => {
    if (urlToken) {
      executeVerification(urlToken);
    }
  }, [urlToken]);

  const executeVerification = async (tokenToVerify) => {
    setLoading(true);
    setError('');
    setInfoMessage('');

    try {
      await verifyEmail(tokenToVerify);
      setVerified(true);
    } catch (err) {
      setError(err.message || 'Verification link is invalid or has expired. Please request a new one.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!inputToken.trim()) {
      setError('Please paste or enter your verification token');
      return;
    }
    executeVerification(inputToken.trim());
  };

  const handleResend = async () => {
    const targetEmail = resendEmail.trim() || user?.email;
    if (!targetEmail) {
      setError('Please enter your account email to receive a new verification link.');
      return;
    }

    setResendLoading(true);
    setError('');

    try {
      const res = await sendVerificationEmail(targetEmail);
      setInfoMessage(res.message || `Verification link sent to ${targetEmail}`);
    } catch (err) {
      setError(err.message || 'Failed to resend verification link');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div
      className="auth-root"
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: isDark ? '#05060A' : '#F1F5F9',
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
        title="Email Verification"
        subtitle="Confirm your identity to unlock complete Script Engine features"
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
              backgroundColor: isDark ? 'rgba(244, 63, 94, 0.12)' : '#FFE4E6',
              border: isDark ? '1px solid rgba(244, 63, 94, 0.3)' : '1px solid #FDA4AF',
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

        {infoMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 16px',
              borderRadius: '12px',
              backgroundColor: isDark ? 'rgba(0, 229, 255, 0.1)' : 'rgba(2, 132, 199, 0.1)',
              border: isDark ? '1px solid rgba(0, 229, 255, 0.25)' : '1px solid rgba(2, 132, 199, 0.25)',
              color: isDark ? '#00E5FF' : '#0284C7',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginBottom: '20px'
            }}
          >
            <Mail size={18} style={{ flexShrink: 0 }} />
            <span>{infoMessage}</span>
          </motion.div>
        )}

        {verified ? (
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
              Email Verified Successfully!
            </h3>

            <p
              style={{
                fontSize: '0.88rem',
                color: isDark ? '#94A3B8' : '#64748B',
                lineHeight: 1.5,
                marginBottom: '24px'
              }}
            >
              Your account email has been verified. You now have uninterrupted access to all collaborative screenwriting, beat sheets, and AI production tools.
            </p>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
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
              <span>Go to Studio Dashboard</span>
              <ArrowRight size={18} />
            </button>
          </motion.div>
        ) : (
          <div>
            <form onSubmit={handleManualSubmit} noValidate>
              <PremiumInput
                label="Verification Token"
                icon={KeyRound}
                type="text"
                value={inputToken}
                onChange={(e) => setInputToken(e.target.value)}
                placeholder="Paste your 64-character token"
                name="token"
                required
              />

              <AuthButton loading={loading} disabled={loading || !inputToken}>
                Verify My Email
              </AuthButton>
            </form>

            {/* Resend Section */}
            <div
              style={{
                marginTop: '28px',
                paddingTop: '20px',
                borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.08)'
              }}
            >
              <p
                style={{
                  fontSize: '0.82rem',
                  color: isDark ? '#94A3B8' : '#64748B',
                  marginBottom: '12px',
                  textAlign: 'center'
                }}
              >
                Didn't receive the verification email or link expired?
              </p>

              {!user && (
                <div style={{ marginBottom: '12px' }}>
                  <PremiumInput
                    label="Account Email"
                    icon={Mail}
                    type="email"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    placeholder="your-email@studio.com"
                    name="resendEmail"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={handleResend}
                disabled={resendLoading}
                style={{
                  width: '100%',
                  height: '42px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#E2E8F0',
                  color: isDark ? '#F8FAFC' : '#1E293B',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #CBD5E1',
                  borderRadius: '10px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: resendLoading ? 'wait' : 'pointer',
                  transition: 'all 150ms ease'
                }}
              >
                <RefreshCw size={14} className={resendLoading ? 'spin' : ''} />
                <span>{resendLoading ? 'Dispatching...' : 'Resend Verification Link'}</span>
              </button>
            </div>

            <div
              style={{
                textAlign: 'center',
                marginTop: '20px',
                fontSize: '0.88rem',
                color: isDark ? '#94A3B8' : '#64748B'
              }}
            >
              <Link
                to="/dashboard"
                style={{
                  color: isDark ? '#00E5FF' : '#0284C7',
                  fontWeight: 600,
                  textDecoration: 'none'
                }}
              >
                Return to Workspace
              </Link>
            </div>
          </div>
        )}
      </AuthCard>
    </div>
  );
};
