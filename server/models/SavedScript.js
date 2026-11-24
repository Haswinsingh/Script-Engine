import mongoose from 'mongoose';

const savedScriptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scriptId: { type: String, required: true }, // can reference ScriptDiscoveryItem ID or external ID
    title: { type: String, required: true, trim: true },
    author: { type: String, default: 'Unknown Writer' },
    category: { type: String, default: 'Cinema & Screenplay' },
    subcategory: { type: String, default: '' },
    contentType: { type: String, default: 'Screenplay' },
    genre: { type: String, default: 'Drama' },
    language: { type: String, default: 'English' },
    year: { type: String, default: '' },
    sourceWebsite: { type: String, default: '' },
    sourceUrl: { type: String, default: '' },
    availability: { type: String, default: 'External Reference' },
    isDownloadable: { type: Boolean, default: false },
    canImport: { type: Boolean, default: false },
    description: { type: String, default: '' },
    excerpt: { type: String, default: '' },
    collectionName: {
      type: String,
      default: 'Favorites',
      trim: true,
      index: true
    },
    personalNotes: { type: String, default: '' },
    tags: [{ type: String }],
    importedProjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null }
  },
  { timestamps: true }
);

savedScriptSchema.index({ userId: 1, scriptId: 1 }, { unique: true });

export const SavedScript = mongoose.model('SavedScript', savedScriptSchema);
