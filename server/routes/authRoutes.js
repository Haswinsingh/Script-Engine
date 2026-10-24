import express from 'express';
import {
  signup,
  login,
  googleAuth,
  facebookAuth,
  getFacebookAuthUrl,
  facebookCallback,
  getMe,
  forgotPassword,
  resetPassword,
  sendVerificationEmail,
  verifyEmail,
  logout
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authLimiter, passwordResetLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Primary authentication
router.post('/signup', authLimiter, signup);
router.post('/login', authLimiter, login);
router.post('/google', authLimiter, googleAuth);
router.post('/facebook', authLimiter, facebookAuth);
router.get('/facebook/url', getFacebookAuthUrl);
router.get('/facebook/callback', facebookCallback);
router.post('/logout', logout);

// Current user profile
router.get('/me', protect, getMe);

// Password recovery
router.post('/forgot-password', passwordResetLimiter, forgotPassword);
router.post('/reset-password', passwordResetLimiter, resetPassword);

// Email verification
router.post('/send-verification', sendVerificationEmail);
router.get('/verify-email/:token', verifyEmail);
router.post('/verify-email', verifyEmail);

export default router;
