import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    firstName: { type: String, default: '', trim: true },
    lastName: { type: String, default: '', trim: true },
    displayName: { type: String, default: '', trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    // passwordHash is required only for local password accounts
    passwordHash: {
      type: String,
      required: function () {
        return !this.googleId && !this.facebookId;
      }
    },
    avatar: { type: String, default: '' },
    profilePicture: { type: String, default: '' },
    facebookProfileLink: { type: String, default: '' },
    bio: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    roles: { type: [String], default: ['Filmmaker'] },
    favoriteFilms: { type: [String], default: [] },
    favoriteGenres: { type: [String], default: [] },

    // Primary provider and list of linked providers
    authProvider: {
      type: String,
      enum: ['local', 'google', 'facebook'],
      default: 'local'
    },
    authProviders: {
      type: [String],
      enum: ['local', 'google', 'facebook'],
      default: ['local']
    },
    googleId: {
      type: String,
      sparse: true,
      unique: true,
      index: true
    },
    facebookId: {
      type: String,
      sparse: true,
      unique: true,
      index: true
    },

    // Email verification state
    isEmailVerified: { type: Boolean, default: false },

    // Session & security metadata
    lastLoginAt: { type: Date, default: Date.now },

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
