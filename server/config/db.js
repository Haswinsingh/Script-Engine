import 'dotenv/config';
import mongoose from 'mongoose';

// Memory Store Fallback for legacy offline route handlers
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
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    const errorMsg = 'CRITICAL: MONGODB_URI environment variable is missing. A persistent database connection is required.';
    console.error(`[Database Error] ${errorMsg}`);
    throw new Error(errorMsg);
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000
    });
    isConnectedToMongo = true;
    const maskedURI = mongoURI.replace(/:([^@]+)@/, ':****@');
    console.log(`[Database] MongoDB Connected Successfully: ${maskedURI}`);
    return mongoose.connection;
  } catch (error) {
    isConnectedToMongo = false;
    console.error(`[Database Error] Critical failure connecting to persistent database: ${error.message}`);
    throw new Error(`Database connection failed: ${error.message}`);
  }
};

export const getDBStatus = () => isConnectedToMongo;
export { memoryStore };
