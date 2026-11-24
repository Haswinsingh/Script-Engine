import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.js';
import { User } from '../models/User.js';
import { getDBStatus } from '../config/db.js';

export const protect = async (req, res, next) => {
  let token;

  // 1. Check Bearer token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // 2. Check token in cookies if available
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no session token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Wait briefly if DB is actively reconnecting
    if (!getDBStatus()) {
      let attempts = 0;
      while (!getDBStatus() && attempts < 4) {
        await new Promise((r) => setTimeout(r, 400));
        attempts++;
      }
    }

    if (getDBStatus()) {
      const user = await User.findById(decoded.id).select('-passwordHash');
      if (!user) {
        return res.status(401).json({ message: 'User account no longer exists' });
      }
      req.user = user;
      next();
    } else {
      return res.status(503).json({
        message: 'Database service is temporarily reconnecting. Please retry in a few moments.'
      });
    }
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session expired. Please sign in again.' });
    }
    return res.status(401).json({ message: 'Token verification failed, please log in again' });
  }
};

export const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (getDBStatus()) {
      const user = await User.findById(decoded.id).select('-passwordHash');
      if (user) {
        req.user = user;
      }
    }
  } catch (err) {
    // optional, ignore invalid token
  }
  return next();
};
