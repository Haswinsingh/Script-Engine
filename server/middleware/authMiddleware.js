import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.js';
import { User } from '../models/User.js';
import { memoryStore, getDBStatus } from '../config/db.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (getDBStatus()) {
      const user = await User.findById(decoded.id).select('-passwordHash');
      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }
      req.user = user;
    } else {
      const memUser = memoryStore.users.find((u) => u._id.toString() === decoded.id);
      if (!memUser) {
        return res.status(401).json({ message: 'User session invalid' });
      }
      req.user = memUser;
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token verification failed, please log in again' });
  }
};
