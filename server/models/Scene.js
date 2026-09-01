import mongoose from 'mongoose';

const sceneSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    sceneNumber: { type: Number, required: true },
    heading: { type: String, required: true },
    location: { type: String, default: 'INTERIOR' },
    time: { type: String, default: 'NIGHT' },
    content: { type: String, default: '' },
    characters: [{ type: String }],
    summary: { type: String, default: '' },
    notes: { type: String, default: '' },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const Scene = mongoose.models.Scene || mongoose.model('Scene', sceneSchema);
