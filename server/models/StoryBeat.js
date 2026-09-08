import mongoose from 'mongoose';

const storyBeatSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    act: { type: String, default: null }, // Null or empty for Brainstorm/Unassigned
    title: { type: String, required: true },
    description: { type: String, default: '' },
    type: { type: String, default: 'Major Beat' },
    order: { type: Number, default: 0 },
    pageStart: { type: Number, default: null },
    pageEnd: { type: Number, default: null },
    sequenceId: { type: String, default: null },
    color: { type: String, default: '' },
    image: { type: String, default: '' },
    tags: { type: [String], default: [] },
    storyline: { type: String, default: '' },
    notes: { type: String, default: '' },
    character: { type: String, default: '' },
    location: { type: String, default: '' }
  },
  { timestamps: true }
);

export const StoryBeat = mongoose.models.StoryBeat || mongoose.model('StoryBeat', storyBeatSchema);
