import mongoose from 'mongoose';

const shareLinkSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    token: { type: String, required: true, unique: true },
    permission: { type: String, enum: ['view', 'edit'], default: 'view' },
    expiresAt: { type: Date }
  },
  { timestamps: true }
);

export const ShareLink = mongoose.models.ShareLink || mongoose.model('ShareLink', shareLinkSchema);
