import mongoose from 'mongoose';

const characterSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    name: { type: String, required: true, trim: true },
    age: { type: String, default: '' },
    role: { type: String, default: 'Supporting' },
    personality: { type: String, default: '' },
    motivation: { type: String, default: '' },
    goal: { type: String, default: '' },
    conflict: { type: String, default: '' },
    backstory: { type: String, default: '' },
    arc: { type: String, default: '' },
    relationships: { type: String, default: '' }
  },
  { timestamps: true }
);

export const Character = mongoose.models.Character || mongoose.model('Character', characterSchema);
