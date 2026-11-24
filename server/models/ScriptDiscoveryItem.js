import mongoose from 'mongoose';

const scriptDiscoveryItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Cinema & Screenplay',
        'Theatre & Stage Plays',
        'Story & Dialogue Writing',
        'Presentation & Speech',
        'News & Journalism',
        'Digital Media & Entertainment'
      ],
      index: true
    },
    subcategory: { type: String, required: true, trim: true, index: true },
    contentType: {
      type: String,
      required: true,
      enum: [
        'Screenplay',
        'Stage Play',
        'Dialogue',
        'Story',
        'Presentation',
        'Speech',
        'News Script',
        'Reporter Script',
        'Podcast',
        'Advertisement'
      ],
      index: true
    },
    genre: {
      type: String,
      required: true,
      enum: [
        'Action',
        'Adventure',
        'Romance',
        'Comedy',
        'Thriller',
        'Horror',
        'Drama',
        'Mystery',
        'Science Fiction',
        'Fantasy',
        'Historical',
        'Documentary',
        'Educational'
      ],
      default: 'Drama',
      index: true
    },
    language: {
      type: String,
      required: true,
      enum: [
        'English',
        'Tamil',
        'Hindi',
        'Telugu',
        'Malayalam',
        'Kannada',
        'Spanish',
        'French',
        'German',
        'Other'
      ],
      default: 'English',
      index: true
    },
    author: { type: String, required: true, trim: true, index: true },
    year: { type: String, default: '' },
    sourceWebsite: { type: String, required: true, trim: true },
    sourceUrl: { type: String, required: true, trim: true },
    availability: {
      type: String,
      enum: [
        'Public Domain',
        'Creative Commons',
        'Officially Published',
        'Educational Fair Use',
        'External Reference'
      ],
      default: 'External Reference',
      index: true
    },
    isDownloadable: { type: Boolean, default: false },
    canImport: { type: Boolean, default: false },
    description: { type: String, default: '' },
    excerpt: { type: String, default: '' },
    fullContent: { type: String, default: '' },
    tags: [{ type: String }],
    featured: { type: Boolean, default: false, index: true },
    trending: { type: Boolean, default: false, index: true },
    viewsCount: { type: Number, default: 0 },
    saveCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

// Compound text index for robust full-text search
scriptDiscoveryItemSchema.index(
  {
    title: 'text',
    author: 'text',
    description: 'text',
    tags: 'text',
    subcategory: 'text',
    excerpt: 'text'
  },
  {
    weights: {
      title: 10,
      author: 6,
      subcategory: 5,
      tags: 4,
      description: 2,
      excerpt: 1
    },
    name: 'ScriptDiscoveryTextIndex'
  }
);

export const ScriptDiscoveryItem = mongoose.model('ScriptDiscoveryItem', scriptDiscoveryItemSchema);
