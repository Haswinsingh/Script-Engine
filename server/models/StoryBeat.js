import mongoose from 'mongoose';

const storyBeatSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    act: { type: String, required: true, enum: ['Act I', 'Act II', 'Act III', 'Epilogue'] },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    type: { type: String, default: 'Major Beat' },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const StoryBeat = mongoose.models.StoryBeat || mongoose.model('StoryBeat', storyBeatSchema);
