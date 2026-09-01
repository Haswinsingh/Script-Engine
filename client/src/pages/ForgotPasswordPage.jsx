import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-root">
      <div className="auth-card">
        <div className="auth-header">
          <h2 className="glow-text-gradient">Reset Password</h2>
          <p>Enter your email to receive password reset instructions</p>
        </div>

        {sent ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <CheckCircle size={48} color="#10b981" style={{ margin: '0 auto 16px auto' }} />
            <h3 style={{ fontSize: '1.1rem', color: '#f8fafc' }}>Check Your Email</h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '12px 0 24px 0' }}>
              We have sent password reset instructions to <strong>{email}</strong>.
            </p>
            <Link to="/login" className="cta-btn secondary">Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-icon-wrapper">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@studio.com"
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="cta-btn primary" style={{ width: '100%' }}>
              <span>{loading ? 'Sending...' : 'Send Reset Link'}</span>
              <ArrowRight size={18} />
            </button>

            <div className="auth-footer">
              Remember your password? <Link to="/login" className="auth-link">Sign in</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
