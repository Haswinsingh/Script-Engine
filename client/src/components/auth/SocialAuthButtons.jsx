import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  initializeGoogleIdentity,
  renderGoogleButton,
  triggerGoogleSignIn,
  triggerFacebookSignIn
} from '../../services/oauthService';
import { Lock, AlertCircle, X, Loader2 } from 'lucide-react';

export const SocialAuthButtons = ({ onError, onSuccess, isSignUp = false }) => {
  const { loginWithGoogle, loginWithFacebook } = useAuth();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [facebookLoading, setFacebookLoading] = useState(false);

  // Safe account linking state
  const [linkConfirmData, setLinkConfirmData] = useState(null);
  const [linkPassword, setLinkPassword] = useState('');
  const [linkLoading, setLinkLoading] = useState(false);
  const [linkError, setLinkError] = useState('');

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID;

  const googleBtnContainerRef = useRef(null);

  const isBusy = googleLoading || facebookLoading;
  const actionText = isSignUp ? 'Sign up' : 'Continue';

  // Initialize FedCM Google Identity Services on mount and render official button overlay
  useEffect(() => {
    if (!googleClientId || googleClientId.includes('your-google-client-id')) return;

    let isMounted = true;

    const setupGoogle = async () => {
      try {
        await initializeGoogleIdentity({
          clientId: googleClientId,
          callback: async (credential) => {
            if (!isMounted) return;
            try {
              setGoogleLoading(true);
              onError('');
              await loginWithGoogle(credential);
              if (onSuccess) onSuccess();
            } catch (backendErr) {
              onError(backendErr.message || 'Google account verification failed on server');
            } finally {
              if (isMounted) setGoogleLoading(false);
            }
          }
        });

        if (googleBtnContainerRef.current && isMounted) {
          googleBtnContainerRef.current.innerHTML = '';
          await renderGoogleButton(googleBtnContainerRef.current, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: isSignUp ? 'signup_with' : 'continue_with',
            shape: 'rectangular',
            width: googleBtnContainerRef.current.offsetWidth || 340
          });
        }
      } catch (err) {
        console.warn('[Google Identity Setup]', err.message);
      }
    };

    setupGoogle();

    return () => {
      isMounted = false;
    };
  }, [googleClientId, isSignUp]);

  // Handle Google OAuth Sign-In (Fallback if overlay is not active)
  const handleGoogleSignIn = async () => {
    if (isBusy) return;

    if (!googleClientId || googleClientId.includes('your-google-client-id')) {
      onError('Google Sign-In is not configured. Please set VITE_GOOGLE_CLIENT_ID in client/.env');
      return;
    }

    try {
      onError('');
      setGoogleLoading(true);

      await triggerGoogleSignIn(googleClientId, async (credential) => {
        try {
          await loginWithGoogle(credential);
          if (onSuccess) onSuccess();
        } catch (backendErr) {
          onError(backendErr.message || 'Google account verification failed on server');
        } finally {
          setGoogleLoading(false);
        }
      });
    } catch (err) {
      setGoogleLoading(false);
      onError(err.message || 'Google authentication was cancelled or encountered an error.');
    }
  };

  // Handle Facebook OAuth Sign-In
  const handleFacebookSignIn = async () => {
    if (isBusy) return;

    if (!facebookAppId || facebookAppId.includes('your-facebook-app-id')) {
      onError('Facebook Sign-In is not configured. Please set VITE_FACEBOOK_APP_ID in client/.env');
      return;
    }

    try {
      onError('');
      setFacebookLoading(true);

      const { accessToken, userID } = await triggerFacebookSignIn(facebookAppId, {
        allowFallback: true
      });

      await loginWithFacebook(accessToken, userID);
      if (onSuccess) onSuccess();
    } catch (err) {
      if (err.requiresPasswordConfirmation) {
        setLinkConfirmData({
          accessToken: err.accessToken || '',
          userID: err.userID || '',
          email: err.email || ''
        });
      } else {
        onError(err.message || 'Failed to authenticate with Facebook');
      }
    } finally {
      setFacebookLoading(false);
    }
  };

  // Confirm account linking with password
  const handleConfirmAccountLinking = async (e) => {
    e.preventDefault();
    if (!linkPassword) {
      setLinkError('Please enter your password to confirm account linking.');
      return;
    }

    setLinkLoading(true);
    setLinkError('');

    try {
      await loginWithFacebook(linkConfirmData.accessToken, linkConfirmData.userID, linkPassword);
      setLinkConfirmData(null);
      if (onSuccess) onSuccess();
    } catch (err) {
      setLinkError(err.message || 'Failed to link account with provided password');
    } finally {
      setLinkLoading(false);
    }
  };

  return (
    <div style={{ width: '100%', marginTop: '20px', marginBottom: '20px' }}>
      {/* SaaS Standard Section Divider */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          textAlign: 'center',
          margin: '22px 0 18px 0',
          color: 'var(--text-divider)',
          fontSize: '0.75rem',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.08em'
        }}
      >
        <div style={{ flex: 1, height: '1px', background: 'var(--border-divider)' }} />
        <span style={{ padding: '0 12px' }}>Or continue with</span>
        <div style={{ flex: 1, height: '1px', background: 'var(--border-divider)' }} />
      </div>

      {/* Button Group Container */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* =========================================================
            GOOGLE LOGIN BUTTON (FedCM-Compatible Official Integration)
            ========================================================= */}
        <div style={{ position: 'relative', width: '100%', height: '48px' }}>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isBusy}
            aria-label={`${actionText} with Google`}
            aria-busy={googleLoading}
            style={{
              width: '100%',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              backgroundColor: 'var(--btn-google-bg)',
              color: 'var(--btn-google-text)',
              border: '1px solid var(--btn-google-border)',
              borderRadius: '12px',
              fontSize: '0.92rem',
              fontWeight: 600,
              fontFamily: 'var(--font-sans)',
              cursor: isBusy ? 'not-allowed' : 'pointer',
              transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: 'var(--btn-google-shadow)',
              position: 'relative',
              opacity: isBusy ? 0.7 : 1,
              outline: 'none',
              userSelect: 'none'
            }}
            onMouseEnter={(e) => {
              if (!isBusy) {
                e.currentTarget.style.backgroundColor = 'var(--btn-google-hover-bg)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isBusy) {
                e.currentTarget.style.backgroundColor = 'var(--btn-google-bg)';
              }
            }}
            onMouseDown={(e) => {
              if (!isBusy) {
                e.currentTarget.style.backgroundColor = 'var(--btn-google-active-bg)';
                e.currentTarget.style.transform = 'translateY(1px)';
              }
            }}
            onMouseUp={(e) => {
              if (!isBusy) {
                e.currentTarget.style.transform = 'translateY(0)';
              }
            }}
            onFocus={(e) => {
              e.currentTarget.style.boxShadow = '0 0 0 3px var(--input-focus-ring)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.boxShadow = 'var(--btn-google-shadow)';
            }}
          >
            {googleLoading ? (
              <Loader2
                size={18}
                style={{
                  color: 'var(--color-cyan)',
                  animation: 'spin 0.8s linear infinite',
                  flexShrink: 0
                }}
              />
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                style={{ flexShrink: 0 }}
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>{actionText} with Google</span>
          </button>

          {/* Real Google Identity Services Button Overlay (Receives authentic user gesture for FedCM) */}
          {googleClientId && !googleClientId.includes('your-google-client-id') && (
            <div
              ref={googleBtnContainerRef}
              title={`${actionText} with Google`}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0.001,
                overflow: 'hidden',
                pointerEvents: isBusy ? 'none' : 'auto',
                cursor: 'pointer',
                zIndex: 2
              }}
            />
          )}
        </div>

        {/* =========================================================
            FACEBOOK LOGIN BUTTON (Official Meta Guidelines)
            ========================================================= */}
        <button
          type="button"
          onClick={handleFacebookSignIn}
          disabled={isBusy}
          aria-label={`${actionText} with Facebook`}
          aria-busy={facebookLoading}
          style={{
            width: '100%',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            backgroundColor: 'var(--btn-facebook-bg)',
            color: 'var(--btn-facebook-text)',
            border: '1px solid transparent',
            borderRadius: '12px',
            fontSize: '0.92rem',
            fontWeight: 600,
            fontFamily: 'var(--font-sans)',
            cursor: isBusy ? 'not-allowed' : 'pointer',
            transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: 'var(--btn-facebook-shadow)',
            position: 'relative',
            opacity: isBusy ? 0.7 : 1,
            outline: 'none',
            userSelect: 'none'
          }}
          onMouseEnter={(e) => {
            if (!isBusy) {
              e.currentTarget.style.backgroundColor = 'var(--btn-facebook-hover-bg)';
              e.currentTarget.style.boxShadow = '0 4px 14px rgba(24, 119, 242, 0.5)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isBusy) {
              e.currentTarget.style.backgroundColor = 'var(--btn-facebook-bg)';
              e.currentTarget.style.boxShadow = 'var(--btn-facebook-shadow)';
            }
          }}
          onMouseDown={(e) => {
            if (!isBusy) {
              e.currentTarget.style.backgroundColor = 'var(--btn-facebook-active-bg)';
              e.currentTarget.style.transform = 'translateY(1px)';
            }
          }}
          onMouseUp={(e) => {
            if (!isBusy) {
              e.currentTarget.style.transform = 'translateY(0)';
            }
          }}
          onFocus={(e) => {
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(24, 119, 242, 0.4)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.boxShadow = 'var(--btn-facebook-shadow)';
          }}
        >
          {facebookLoading ? (
            <Loader2
              size={18}
              style={{
                color: '#FFFFFF',
                animation: 'spin 0.8s linear infinite',
                flexShrink: 0
              }}
            />
          ) : (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="#FFFFFF"
              style={{ flexShrink: 0 }}
              aria-hidden="true"
            >
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
          )}
          <span>{actionText} with Facebook</span>
        </button>
      </div>

      {/* =========================================================
          SAFE ACCOUNT LINKING CONFIRMATION MODAL
          ========================================================= */}
      {linkConfirmData && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '420px',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '20px',
              padding: '28px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
              position: 'relative'
            }}
          >
            <button
              type="button"
              onClick={() => setLinkConfirmData(null)}
              aria-label="Close modal"
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', color: 'var(--color-cyan)' }}>
              <Lock size={22} />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                Confirm Account Linking
              </h3>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '18px' }}>
              An account with email <strong>{linkConfirmData.email}</strong> is already registered. Please enter your Script Engine password to securely link your Facebook account.
            </p>

            {linkError && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(244, 63, 94, 0.15)',
                  color: '#F43F5E',
                  fontSize: '0.82rem',
                  marginBottom: '16px'
                }}
              >
                <AlertCircle size={16} />
                <span>{linkError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmAccountLinking}>
              <div style={{ marginBottom: '18px' }}>
                <input
                  type="password"
                  value={linkPassword}
                  onChange={(e) => setLinkPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  style={{
                    width: '100%',
                    height: '46px',
                    borderRadius: '10px',
                    border: '1px solid var(--input-border)',
                    backgroundColor: 'var(--input-bg)',
                    color: 'var(--input-text)',
                    padding: '0 14px',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setLinkConfirmData(null)}
                  style={{
                    flex: 1,
                    height: '42px',
                    borderRadius: '10px',
                    border: '1px solid var(--input-border)',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={linkLoading}
                  style={{
                    flex: 2,
                    height: '42px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #00E5FF 0%, #2196FF 100%)',
                    color: '#05060A',
                    fontWeight: 700,
                    cursor: linkLoading ? 'wait' : 'pointer'
                  }}
                >
                  {linkLoading ? 'Verifying...' : 'Verify & Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
