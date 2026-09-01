import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    displayName: { type: String, default: '' },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    avatar: { type: String, default: '' },
    bio: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    roles: { type: [String], default: ['Filmmaker'] },
    favoriteFilms: { type: [String], default: [] },
    favoriteGenres: { type: [String], default: [] },
    preferences: {
      theme: { type: String, default: 'dark' },
      fontSize: { type: Number, default: 14 },
      autosave: { type: Boolean, default: true },
      notifications: { type: Boolean, default: true },
      showFormattingHints: { type: Boolean, default: true },
      showPageBreaks: { type: Boolean, default: true }
    }
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);
