import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import mongoose from 'mongoose';

// Legacy in-memory fallback container for temporary development fallback only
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
  resetTokens: [],
  catalogItems: [],
  people: [],
  scriptDiscoveryItems: [],
  savedScripts: [],
  searchHistory: [],
  files: []
};

// Listen to Mongoose connection lifecycle events
mongoose.connection.on('connected', () => {
  console.log('[Database] MongoDB connection established successfully.');
});

mongoose.connection.on('disconnected', () => {
  console.warn('[Database Warning] MongoDB connection lost. Mongoose will attempt automatic reconnection...');
});

mongoose.connection.on('reconnected', () => {
  console.log('[Database] MongoDB connection re-established.');
});

mongoose.connection.on('error', (err) => {
  console.error('[Database Error] MongoDB connection error:', err.message);
});

export const connectDB = async (maxRetries = 5, retryDelay = 2000) => {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    const errorMsg = 'CRITICAL: MONGODB_URI environment variable is missing. A persistent database connection is required.';
    console.error(`[Database Error] ${errorMsg}`);
    throw new Error(errorMsg);
  }

  mongoose.set('strictQuery', true);

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
      }

      const connection = await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
        minPoolSize: 2
      });

      const maskedURI = mongoURI.replace(/:([^@]+)@/, ':****@');
      console.log(`[Database] MongoDB Connected (Attempt ${attempt}/${maxRetries}): ${maskedURI}`);
      return connection;
    } catch (error) {
      console.error(`[Database Error] Connection attempt ${attempt} failed: ${error.message}`);
      if (attempt < maxRetries) {
        console.log(`[Database] Retrying connection in ${retryDelay / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
        retryDelay *= 1.5; // exponential backoff
      } else {
        throw new Error(`Database connection failed after ${maxRetries} attempts: ${error.message}`);
      }
    }
  }
};

export const getDBStatus = () => mongoose.connection.readyState === 1;

export { memoryStore };
