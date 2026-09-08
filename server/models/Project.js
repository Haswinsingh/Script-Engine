import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    logline: { type: String, default: '' },
    description: { type: String, default: '' },
    genre: { type: String, default: 'Sci-Fi' },
    format: { type: String, default: 'Feature Film' },
    language: { type: String, default: 'English' },
    targetDuration: { type: String, default: '120 mins' },
    status: { type: String, default: 'In Progress' },
    isFavorite: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    lastOpenedAt: { type: Date, default: Date.now },
    titlePage: {
      enabled: { type: Boolean, default: true },
      title: { type: String, default: '' },
      writtenBy: { type: String, default: 'written by' },
      author: { type: String, default: '' },
      address: { type: String, default: '' },
      phone: { type: String, default: '' },
      email: { type: String, default: '' }
    },
    storyboardData: { type: String, default: '' },
    beatSheetConfig: { type: mongoose.Schema.Types.Mixed, default: null }
  },
  { timestamps: true }
);

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
