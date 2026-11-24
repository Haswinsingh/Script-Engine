import mongoose from 'mongoose';

const projectFileSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    screenplayId: { type: mongoose.Schema.Types.ObjectId, ref: 'Script', default: null },
    originalName: { type: String, required: true },
    filename: { type: String, required: true },
    url: { type: String, required: true },
    mimeType: { type: String, default: 'image/png' },
    fileSize: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    category: {
      type: String,
      default: 'Scene References',
      enum: [
        'Scene References',
        'Character References',
        'Location References',
        'Storyboard Images',
        'Other Images',
        'Scripts',
        'Media',
        'Documents'
      ]
    },
    caption: { type: String, default: '' },
    description: { type: String, default: '' },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

export const ProjectFile = mongoose.models.ProjectFile || mongoose.model('ProjectFile', projectFileSchema);
