import mongoose from 'mongoose';

// Memory Store Fallback for offline environments
const memoryStore = {
  users: [],
  projects: [],
  scenes: [],
  characters: [],
  storyBeats: [],
  scripts: [],
  notes: [],
  notifications: [],
  supportTickets: [],
  shareLinks: [],
  resetTokens: []
};

let isConnectedToMongo = false;

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/script-engine';
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2500
    });
    isConnectedToMongo = true;
    console.log('MongoDB Connected Successfully:', mongoURI);
  } catch (error) {
    console.warn('MongoDB connection fallback to In-Memory Engine:', error.message);
    isConnectedToMongo = false;
  }
};

export const getDBStatus = () => isConnectedToMongo;
export { memoryStore };
