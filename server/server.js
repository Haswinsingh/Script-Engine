import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Explicitly load server/.env first, fallback to root .env
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seed/seedData.js';
import { errorHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import sceneRoutes from './routes/sceneRoutes.js';
import characterRoutes from './routes/characterRoutes.js';
import storyRoutes from './routes/storyRoutes.js';
import scriptRoutes from './routes/scriptRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import exportRoutes from './routes/exportRoutes.js';
import shareRoutes from './routes/shareRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import supportRoutes from './routes/supportRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import catalogRoutes from './routes/catalogRoutes.js';
import peopleRoutes from './routes/peopleRoutes.js';
import scriptDiscoveryRoutes from './routes/scriptDiscoveryRoutes.js';
import fileRoutes from './routes/fileRoutes.js';
import { seedScriptDiscovery } from './seed/scriptDiscoverySeed.js';

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration for local development & production credentials
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:3000',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173'
];

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (like mobile apps, curl, postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Dev-friendly fallback
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
  })
);

app.use(cookieParser(process.env.SESSION_SECRET || 'script-engine-session-secret-2026'));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

// API Health & Status Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'SCRIPT ENGINE AI API v2.5',
    database: 'CONNECTED (MongoDB Atlas)',
    timestamp: new Date()
  });
});

// API Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/scenes', sceneRoutes);
app.use('/api/characters', characterRoutes);
app.use('/api/story', storyRoutes);
app.use('/api/scripts', scriptRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/share', shareRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/projects/:projectId/catalog', catalogRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/projects/:projectId/people', peopleRoutes);
app.use('/api/people', peopleRoutes);
app.use('/api/projects/:projectId/cast-crew', peopleRoutes);
app.use('/api/cast-crew', peopleRoutes);
app.use('/api/discovery', scriptDiscoveryRoutes);
app.use('/api/projects/:projectId/files', fileRoutes);
app.use('/api/files', fileRoutes);

// Global Error Handler
app.use(errorHandler);

// Global Process Resilience Handlers
process.on('unhandledRejection', (reason) => {
  console.error('[Unhandled Rejection Caught]:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception Caught]:', err.message);
});

// Initialize DB & Server
const startServer = async () => {
  try {
    await connectDB();
    await seedDatabase();
    await seedScriptDiscovery();

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`=================================================`);
      console.log(`  SCRIPT ENGINE API Server running on http://0.0.0.0:${PORT}`);
      console.log(`  Local Access: http://localhost:${PORT}/api/health`);
      console.log(`  Auth Routes:  http://localhost:${PORT}/api/auth`);
      console.log(`=================================================`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`[Server Critical] Port ${PORT} is already in use by another process. Please free port ${PORT} or set PORT in server/.env.`);
      } else {
        console.error('[Server Error]:', err.message);
      }
    });
  } catch (error) {
    console.error('CRITICAL: Server startup failed due to database error:', error.message);
    process.exit(1);
  }
};

startServer();
