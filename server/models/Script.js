import mongoose from 'mongoose';

const scriptSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, unique: true },
    content: { type: String, default: '' },
    version: { type: Number, default: 1 },
    wordCount: { type: Number, default: 0 },
    pageCount: { type: Number, default: 1 }
  },
  { timestamps: true }
);

export const Script = mongoose.models.Script || mongoose.model('Script', scriptSchema);
