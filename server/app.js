import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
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

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'SCRIPT ENGINE AI API v2.5',
    timestamp: new Date()
  });
});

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

app.use(errorHandler);

export default app;
