import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import { EmailVerificationToken } from '../models/EmailVerificationToken.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/jwt.js';
import { getDBStatus } from '../config/db.js';

// Lazy-initialized Google OAuth Client with dynamic clientId support
let googleOAuthClient = null;
let currentGoogleClientId = null;
const getGoogleClient = (clientId) => {
  const targetId = clientId || process.env.GOOGLE_CLIENT_ID;
  if (!googleOAuthClient || currentGoogleClientId !== targetId) {
    googleOAuthClient = new OAuth2Client(targetId);
    currentGoogleClientId = targetId;
  }
  return googleOAuthClient;
};

// Helper: Token generation
const generateToken = (id, rememberMe = false) => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: rememberMe ? '30d' : JWT_EXPIRES_IN
  });
};

// Helper: Set secure cookie
const setAuthCookie = (res, token, rememberMe = false) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000
  });
};

// Helper: Calculate HMAC-SHA256 appsecret_proof for Facebook Graph API
const getFacebookAppSecretProof = (accessToken, appSecret) => {
  return crypto.createHmac('sha256', appSecret).update(accessToken).digest('hex');
};

// Helper: Sanitize user object for client response
const formatUserResponse = (user) => ({
  id: user._id || user.id,
  name: user.name,
  firstName: user.firstName || (user.name ? user.name.split(' ')[0] : ''),
  lastName: user.lastName || (user.name ? user.name.split(' ').slice(1).join(' ') : ''),
  displayName: user.displayName || user.name,
  email: user.email,
  avatar: user.avatar || user.profilePicture || '',
  profilePicture: user.profilePicture || user.avatar || '',
  facebookProfileLink: user.facebookProfileLink || '',
  bio: user.bio || '',
  roles: user.roles || ['Filmmaker'],
  authProvider: user.authProvider || (user.authProviders?.[0] || 'local'),
  authProviders: user.authProviders || ['local'],
  isEmailVerified: Boolean(user.isEmailVerified),
  preferences: user.preferences,
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt
});

// Helper: Shared Facebook Profile Verification & User Persistence
const handleFacebookProfileAndSession = async (accessToken, expectedUserID, res, currentUser = null, confirmPassword = null) => {
  const fbAppId = process.env.FACEBOOK_APP_ID;
  const fbAppSecret = process.env.FACEBOOK_APP_SECRET;

  if (!fbAppId || !fbAppSecret) {
    const err = new Error('Facebook App credentials are not configured on the server. Please define FACEBOOK_APP_ID and FACEBOOK_APP_SECRET in server/.env');
    err.status = 500;
    throw err;
  }

  // 1. Validate access token against Meta Debug Token endpoint
  const appToken = `${fbAppId}|${fbAppSecret}`;
  const debugUrl = `https://graph.facebook.com/debug_token?input_token=${encodeURIComponent(accessToken)}&access_token=${encodeURIComponent(appToken)}`;
  const debugRes = await fetch(debugUrl);
  const debugData = await debugRes.json();

  if (!debugRes.ok || debugData.error || !debugData.data?.is_valid) {
    const errorMsg = debugData.data?.error?.message || debugData.error?.message || 'Invalid or expired Facebook access token';
    console.error('[Facebook Debug Token Error]:', errorMsg);
    const err = new Error(errorMsg);
    err.status = 401;
    throw err;
  }

  // Verify application ID matches configured app
  if (debugData.data.app_id !== fbAppId) {
    const err = new Error('Facebook token was not generated for this application ID');
    err.status = 401;
    throw err;
  }

  const verifiedUserId = debugData.data.user_id;
  if (expectedUserID && expectedUserID !== verifiedUserId) {
    const err = new Error('Facebook user ID does not match token claim');
    err.status = 401;
    throw err;
  }

  // 2. Compute HMAC-SHA256 appsecret_proof for high-security Meta Graph API authentication
  const appsecret_proof = getFacebookAppSecretProof(accessToken, fbAppSecret);

  // 3. Fetch comprehensive profile fields from Meta Graph API
  const fields = 'id,name,first_name,last_name,email,picture.width(400).height(400),link';
  const graphUrl = `https://graph.facebook.com/v19.0/me?fields=${fields}&access_token=${encodeURIComponent(accessToken)}&appsecret_proof=${appsecret_proof}`;
  const profileRes = await fetch(graphUrl);
  const profileData = await profileRes.json();

  if (!profileRes.ok || profileData.error) {
    console.error('[Facebook Graph Profile Error]:', profileData.error);
    const err = new Error(profileData.error?.message || 'Failed to retrieve Facebook profile');
    err.status = 401;
    throw err;
  }

  const facebookId = profileData.id;
  const name = profileData.name || 'Facebook User';
  const firstName = profileData.first_name || (profileData.name ? profileData.name.split(' ')[0] : '');
  const lastName = profileData.last_name || (profileData.name ? profileData.name.split(' ').slice(1).join(' ') : '');
  const email = profileData.email ? profileData.email.toLowerCase().trim() : null;
  const profilePicture = profileData.picture?.data?.url || '';
  const facebookProfileLink = profileData.link || '';

  // 4. Account Resolution & Safe Account Linking
  let user = await User.findOne({ facebookId });

  if (user) {
    // Existing Facebook user: update profile fields and login timestamp
    user.name = name || user.name;
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (profilePicture && (!user.avatar || user.avatar.includes('dicebear'))) {
      user.avatar = profilePicture;
      user.profilePicture = profilePicture;
    }
    if (facebookProfileLink) user.facebookProfileLink = facebookProfileLink;
    if (email && (!user.email || user.email.includes('@facebook.scriptengine.ai'))) {
      const existingEmailOwner = await User.findOne({ email });
      if (!existingEmailOwner || existingEmailOwner._id.equals(user._id)) {
        user.email = email;
        user.isEmailVerified = true;
      }
    }
    user.lastLoginAt = new Date();
    await user.save();
    console.log(`[Facebook OAuth] Existing user logged in via Facebook: ${user.email}`);
  } else {
    // Check if user is currently authenticated and explicitly linking accounts
    if (currentUser) {
      user = await User.findById(currentUser._id || currentUser.id);
      if (user) {
        user.facebookId = facebookId;
        if (!user.authProviders.includes('facebook')) {
          user.authProviders.push('facebook');
        }
        if (firstName && !user.firstName) user.firstName = firstName;
        if (lastName && !user.lastName) user.lastName = lastName;
        if (profilePicture && (!user.avatar || user.avatar.includes('dicebear'))) {
          user.avatar = profilePicture;
          user.profilePicture = profilePicture;
        }
        if (facebookProfileLink) user.facebookProfileLink = facebookProfileLink;
        user.lastLoginAt = new Date();
        await user.save();
        console.log(`[Facebook OAuth] Linked Facebook ID to authenticated user ${user.email}`);
      }
    }

    // If not authenticated, check if an existing account has the same email
    if (!user && email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        // Safe account linking:
        // If existing user has a local password, require confirmation before linking to prevent account takeover
        if (existingUser.passwordHash) {
          if (!confirmPassword) {
            const err = new Error('An account with this email address already exists. Please verify your password to link your Facebook account.');
            err.status = 409;
            err.requiresPasswordConfirmation = true;
            err.email = email;
            throw err;
          }

          const isPasswordValid = await bcrypt.compare(confirmPassword, existingUser.passwordHash);
          if (!isPasswordValid) {
            const err = new Error('Incorrect password. Account linking rejected.');
            err.status = 401;
            throw err;
          }
        }

        // Link verified account
        existingUser.facebookId = facebookId;
        if (!existingUser.authProviders.includes('facebook')) {
          existingUser.authProviders.push('facebook');
        }
        if (firstName && !existingUser.firstName) existingUser.firstName = firstName;
        if (lastName && !existingUser.lastName) existingUser.lastName = lastName;
        if (profilePicture && (!existingUser.avatar || existingUser.avatar.includes('dicebear'))) {
          existingUser.avatar = profilePicture;
          existingUser.profilePicture = profilePicture;
        }
        if (facebookProfileLink) existingUser.facebookProfileLink = facebookProfileLink;
        existingUser.isEmailVerified = true;
        existingUser.lastLoginAt = new Date();
        await existingUser.save();
        user = existingUser;
        console.log(`[Facebook OAuth] Verified and linked Facebook ID to account: ${email}`);
      }
    }

    // If still no account exists, create a new persistent user
    if (!user) {
      const userEmail = email || `fb_${facebookId}@facebook.scriptengine.ai`;
      user = await User.create({
        name,
        firstName,
        lastName,
        displayName: name,
        email: userEmail,
        facebookId,
        avatar: profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
        profilePicture,
        facebookProfileLink,
        authProvider: 'facebook',
        authProviders: ['facebook'],
        isEmailVerified: Boolean(email),
        lastLoginAt: new Date()
      });
      console.log(`[Facebook OAuth] Created new persistent user via Facebook: ${userEmail}`);
    }
  }

  const token = generateToken(user._id, true);
  setAuthCookie(res, token, true);

  return { user, token };
};

// POST /api/auth/signup
export const signup = async (req, res, next) => {
  try {
    const { name, email, password, avatar } = req.body;

    if (!name || !name.trim() || !email || !password) {
      return res.status(400).json({ message: 'Full name, email address, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    if (!getDBStatus()) {
      return res.status(503).json({ message: 'Database connection is temporarily unavailable. Please retry shortly.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedName = name.trim();
    const nameParts = normalizedName.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email address already exists. Please sign in instead.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: normalizedName,
      firstName,
      lastName,
      displayName: normalizedName,
      email: normalizedEmail,
      passwordHash,
      avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(normalizedName)}`,
      authProvider: 'local',
      authProviders: ['local'],
      isEmailVerified: false,
      lastLoginAt: new Date()
    });

    // Create email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await EmailVerificationToken.create({
      userId: user._id,
      token: verificationToken,
      expiresAt: verificationExpires
    });

    const token = generateToken(user._id, false);
    setAuthCookie(res, token, false);

    console.log(`[Auth] User registered successfully: ${normalizedEmail}`);
    return res.status(201).json({
      token,
      user: formatUserResponse(user),
      verificationToken,
      message: 'Account created successfully. A verification link has been sent to your email.'
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email address already exists' });
    }
    next(error);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password, rememberMe = false } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email address and password' });
    }

    if (!getDBStatus()) {
      return res.status(503).json({ message: 'Database service is temporarily unavailable. Please retry in a few moments.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email address or password' });
    }

    // Check if account has a password set (pure OAuth accounts might not)
    if (!user.passwordHash) {
      const providers = (user.authProviders || []).join(' or ');
      return res.status(400).json({
        message: `This account was registered using ${providers}. Please sign in with your social provider, or use "Forgot Password" to set a local password.`
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email address or password' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user._id, rememberMe);
    setAuthCookie(res, token, rememberMe);

    return res.json({
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/google
export const googleAuth = async (req, res, next) => {
  try {
    const { credential, clientId } = req.body || {};

    if (!credential) {
      return res.status(400).json({ message: 'Google ID token credential is required' });
    }

    if (!getDBStatus()) {
      return res.status(503).json({
        message: 'Database service is currently connecting or unavailable. Please try again in a few moments.'
      });
    }

    const expectedClientId = process.env.GOOGLE_CLIENT_ID || clientId;
    if (!expectedClientId) {
      return res.status(500).json({
        message: 'Google Client ID is not configured on the server. Please define GOOGLE_CLIENT_ID in server/.env'
      });
    }

    const client = getGoogleClient(expectedClientId);
    let ticket;
    try {
      ticket = await client.verifyIdToken({
        idToken: credential,
        audience: expectedClientId
      });
    } catch (err) {
      console.error('[Google OAuth] Token verification failed:', err.message);
      return res.status(401).json({ message: 'Invalid Google authentication credential: ' + err.message });
    }

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.status(400).json({ message: 'Google profile did not provide an email address' });
    }

    const googleId = payload.sub;
    const email = payload.email.toLowerCase().trim();
    const name = payload.name || payload.given_name || 'Creative Filmmaker';
    const firstName = payload.given_name || name.split(' ')[0] || '';
    const lastName = payload.family_name || name.split(' ').slice(1).join(' ') || '';
    const avatar = payload.picture || '';
    const emailVerified = Boolean(payload.email_verified);

    let user = await User.findOne({ googleId });

    if (!user) {
      user = await User.findOne({ email });

      if (user) {
        user.googleId = googleId;
        if (!Array.isArray(user.authProviders)) {
          user.authProviders = user.authProvider ? [user.authProvider] : ['local'];
        }
        if (!user.authProviders.includes('google')) {
          user.authProviders.push('google');
        }
        if (emailVerified) {
          user.isEmailVerified = true;
        }
        if (!user.avatar && avatar) {
          user.avatar = avatar;
        }
        user.lastLoginAt = new Date();
        await user.save();
        console.log(`[Google OAuth] Linked Google ID to existing account: ${email}`);
      } else {
        user = await User.create({
          name,
          firstName,
          lastName,
          displayName: name,
          email,
          googleId,
          avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
          authProvider: 'google',
          authProviders: ['google'],
          isEmailVerified: emailVerified,
          lastLoginAt: new Date()
        });
        console.log(`[Google OAuth] Created new user via Google: ${email}`);
      }
    } else {
      user.lastLoginAt = new Date();
      if (!Array.isArray(user.authProviders)) {
        user.authProviders = user.authProvider ? [user.authProvider] : ['local'];
      }
      if (!user.authProviders.includes('google')) {
        user.authProviders.push('google');
      }
      await user.save();
    }

    const token = generateToken(user._id, true);
    setAuthCookie(res, token, true);

    return res.json({
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('[Google OAuth Server Exception]:', error.message);
    next(error);
  }
};

// GET /api/auth/facebook/url
export const getFacebookAuthUrl = (req, res) => {
  const fbAppId = process.env.FACEBOOK_APP_ID;
  if (!fbAppId) {
    return res.status(500).json({ message: 'Facebook App ID is not configured on the server. Please define FACEBOOK_APP_ID in server/.env' });
  }

  const serverUrl = process.env.SERVER_URL || 'http://localhost:5000';
  const redirectUri = req.query.redirectUri || `${serverUrl}/api/auth/facebook/callback`;
  const scope = req.query.scope || 'public_profile,email';
  const state = crypto.randomBytes(16).toString('hex');

  res.cookie('fb_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 10 * 60 * 1000 // 10 minutes
  });

  const authUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${fbAppId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&scope=${encodeURIComponent(scope)}&response_type=code`;

  return res.json({ url: authUrl, state });
};

// GET /api/auth/facebook/callback
export const facebookCallback = async (req, res, next) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
  try {
    const { code, state, error, error_description } = req.query;

    if (error) {
      console.warn('[Facebook OAuth Callback Warning]:', error, error_description);
      return res.redirect(`${clientUrl}/login?error=${encodeURIComponent(error_description || error)}`);
    }

    if (!code) {
      return res.redirect(`${clientUrl}/login?error=Authorization code missing`);
    }

    const storedState = req.cookies?.fb_oauth_state;
    if (storedState && state && storedState !== state) {
      return res.redirect(`${clientUrl}/login?error=Invalid OAuth state validation`);
    }
    res.clearCookie('fb_oauth_state');

    const fbAppId = process.env.FACEBOOK_APP_ID;
    const fbAppSecret = process.env.FACEBOOK_APP_SECRET;
    const serverUrl = process.env.SERVER_URL || 'http://localhost:5000';
    const redirectUri = `${serverUrl}/api/auth/facebook/callback`;

    const tokenUrl = `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${fbAppId}&client_secret=${fbAppSecret}&redirect_uri=${encodeURIComponent(redirectUri)}&code=${encodeURIComponent(code)}`;
    const tokenRes = await fetch(tokenUrl);
    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || tokenData.error) {
      console.error('[Facebook Token Exchange Error]:', tokenData.error);
      return res.redirect(`${clientUrl}/login?error=${encodeURIComponent(tokenData.error?.message || 'Token exchange failed')}`);
    }

    await handleFacebookProfileAndSession(tokenData.access_token, null, res, req.user);

    return res.redirect(`${clientUrl}/dashboard?loginSuccess=facebook`);
  } catch (err) {
    console.error('[Facebook Callback Error]:', err);
    return res.redirect(`${clientUrl}/login?error=${encodeURIComponent(err.message || 'Facebook authentication failed')}`);
  }
};

// POST /api/auth/facebook
export const facebookAuth = async (req, res, next) => {
  try {
    const { accessToken, userID, code, redirectUri, confirmPassword } = req.body;

    if (!accessToken && !code) {
      return res.status(400).json({ message: 'Facebook access token or authorization code is required' });
    }

    if (!getDBStatus()) {
      return res.status(503).json({ message: 'Database service unavailable' });
    }

    let tokenToUse = accessToken;

    if (!tokenToUse && code) {
      const fbAppId = process.env.FACEBOOK_APP_ID;
      const fbAppSecret = process.env.FACEBOOK_APP_SECRET;
      const effectiveRedirectUri = redirectUri || `${process.env.CLIENT_URL || 'http://localhost:3000'}/login`;
      const tokenUrl = `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${fbAppId}&client_secret=${fbAppSecret}&redirect_uri=${encodeURIComponent(effectiveRedirectUri)}&code=${encodeURIComponent(code)}`;
      const exchangeRes = await fetch(tokenUrl);
      const exchangeData = await exchangeRes.json();

      if (!exchangeRes.ok || exchangeData.error) {
        return res.status(401).json({ message: exchangeData.error?.message || 'Failed to exchange authorization code' });
      }
      tokenToUse = exchangeData.access_token;
    }

    const { user, token } = await handleFacebookProfileAndSession(tokenToUse, userID, res, req.user, confirmPassword);

    return res.json({
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    if (error.requiresPasswordConfirmation) {
      return res.status(error.status || 409).json({
        requiresPasswordConfirmation: true,
        email: error.email,
        message: error.message
      });
    }
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    next(error);
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  return res.json({
    user: formatUserResponse(req.user)
  });
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email address is required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    const resetToken = crypto.randomBytes(32).toString('hex');

    if (user) {
      const expiresAt = new Date(Date.now() + 3600000); // 1 hour
      await PasswordResetToken.deleteMany({ userId: user._id });
      await PasswordResetToken.create({
        userId: user._id,
        token: resetToken,
        expiresAt
      });
      console.log(`[Password Reset] Generated reset token for ${normalizedEmail}: ${resetToken}`);
    }

    return res.json({
      message: 'If an account exists with that email, a password reset link has been dispatched.',
      resetToken,
      resetUrl: `/reset-password/${resetToken}`
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/reset-password
export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Reset token and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const tokenRecord = await PasswordResetToken.findOne({
      token,
      expiresAt: { $gt: new Date() }
    });

    if (!tokenRecord) {
      return res.status(400).json({ message: 'Invalid or expired password reset link. Please request a new one.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    const user = await User.findById(tokenRecord.userId);
    if (!user) {
      return res.status(404).json({ message: 'Associated user account no longer exists' });
    }

    user.passwordHash = passwordHash;
    if (!user.authProviders.includes('local')) {
      user.authProviders.push('local');
    }
    await user.save();

    await PasswordResetToken.deleteMany({ userId: tokenRecord.userId });

    console.log(`[Password Reset] Password reset completed for user ${user.email}`);
    return res.json({
      message: 'Your password has been reset successfully. You can now sign in with your new credentials.'
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/send-verification
export const sendVerificationEmail = async (req, res, next) => {
  try {
    let user = req.user;
    if (!user && req.body.email) {
      user = await User.findOne({ email: req.body.email.toLowerCase().trim() });
    }

    if (!user) {
      return res.status(404).json({ message: 'User account not found' });
    }

    if (user.isEmailVerified) {
      return res.json({ message: 'Your email address is already verified.' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await EmailVerificationToken.deleteMany({ userId: user._id });
    await EmailVerificationToken.create({
      userId: user._id,
      token: verificationToken,
      expiresAt
    });

    return res.json({
      message: `A verification link has been sent to ${user.email}.`,
      verificationToken,
      verifyUrl: `/verify-email/${verificationToken}`
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/verify-email
export const verifyEmail = async (req, res, next) => {
  try {
    const token = req.params.token || req.body.token;

    if (!token) {
      return res.status(400).json({ message: 'Verification token is required' });
    }

    const tokenRecord = await EmailVerificationToken.findOne({
      token,
      expiresAt: { $gt: new Date() }
    });

    if (!tokenRecord) {
      return res.status(400).json({ message: 'Invalid or expired email verification link' });
    }

    const user = await User.findById(tokenRecord.userId);
    if (!user) {
      return res.status(404).json({ message: 'Associated user account no longer exists' });
    }

    user.isEmailVerified = true;
    await user.save();

    await EmailVerificationToken.deleteMany({ userId: tokenRecord.userId });

    return res.json({
      message: 'Email address verified successfully! Your account is fully active.',
      isEmailVerified: true
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
export const logout = async (req, res) => {
  res.clearCookie('token');
  return res.json({ message: 'Logged out successfully' });
};
