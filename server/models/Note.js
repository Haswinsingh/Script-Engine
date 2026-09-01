import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    content: { type: String, default: '' },
    isPinned: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Note = mongoose.models.Note || mongoose.model('Note', noteSchema);
