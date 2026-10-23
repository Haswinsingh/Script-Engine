import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/users/profile
export const getProfile = async (req, res) => {
  res.json({ user: req.user });
};

// PUT /api/users/profile
export const updateProfile = async (req, res, next) => {
  try {
    const { name, avatar, displayName, bio, phone, address, roles, favoriteFilms, favoriteGenres } = req.body;
    const userId = req.user._id || req.user.id;

    if (getDBStatus()) {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ message: 'User not found' });
      if (name !== undefined) user.name = name;
      if (avatar !== undefined) user.avatar = avatar;
      if (displayName !== undefined) user.displayName = displayName;
      if (bio !== undefined) user.bio = bio;
      if (phone !== undefined) user.phone = phone;
      if (address !== undefined) user.address = address;
      if (roles !== undefined) user.roles = roles;
      if (favoriteFilms !== undefined) user.favoriteFilms = favoriteFilms;
      await user.save();
      const userObj = user.toObject ? user.toObject() : { ...user };
      delete userObj.passwordHash;
      return res.json({ message: 'Profile updated successfully', user: userObj });
    } else {
      const memUser = memoryStore.users.find((u) => u._id.toString() === userId.toString());
      if (memUser) {
        if (name !== undefined) memUser.name = name;
        if (avatar !== undefined) memUser.avatar = avatar;
        if (displayName !== undefined) memUser.displayName = displayName;
        if (bio !== undefined) memUser.bio = bio;
        if (phone !== undefined) memUser.phone = phone;
        if (address !== undefined) memUser.address = address;
        if (roles !== undefined) memUser.roles = roles;
        if (favoriteFilms !== undefined) memUser.favoriteFilms = favoriteFilms;
        if (favoriteGenres !== undefined) memUser.favoriteGenres = favoriteGenres;
        return res.json({ message: 'Profile updated successfully', user: memUser });
      }
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/password
export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id || req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required' });
    }

    if (getDBStatus()) {
      const user = await User.findById(userId);
      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) return res.status(400).json({ message: 'Incorrect current password' });

      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(newPassword, salt);
      await user.save();
      return res.json({ message: 'Password updated successfully' });
    } else {
      const memUser = memoryStore.users.find((u) => u._id.toString() === userId.toString());
      if (memUser) {
        const isMatch = await bcrypt.compare(currentPassword, memUser.passwordHash);
        if (!isMatch) return res.status(400).json({ message: 'Incorrect current password' });
        const salt = await bcrypt.genSalt(10);
        memUser.passwordHash = await bcrypt.hash(newPassword, salt);
        return res.json({ message: 'Password updated successfully' });
      }
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/preferences
export const updatePreferences = async (req, res, next) => {
  try {
    const { theme, fontSize, autosave, notifications } = req.body;
    const userId = req.user._id || req.user.id;

    if (getDBStatus()) {
      const user = await User.findById(userId);
      user.preferences = { ...user.preferences, theme, fontSize, autosave, notifications };
      await user.save();
      return res.json({ message: 'Preferences saved', preferences: user.preferences });
    } else {
      const memUser = memoryStore.users.find((u) => u._id.toString() === userId.toString());
      if (memUser) {
        memUser.preferences = { ...memUser.preferences, theme, fontSize, autosave, notifications };
        return res.json({ message: 'Preferences saved', preferences: memUser.preferences });
      }
    }
  } catch (error) {
    next(error);
  }
};
