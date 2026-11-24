import express from 'express';
import {
  uploadFile,
  getProjectFiles,
  getFileById,
  updateFile,
  deleteFile,
  serveRawFile
} from '../controllers/fileController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router({ mergeParams: true });

// Upload endpoints
router.post('/upload', optionalAuth, uploadFile);
router.post('/', optionalAuth, uploadFile);

// Project files list
router.get('/project/:projectId', optionalAuth, getProjectFiles);
router.get('/', optionalAuth, getProjectFiles);

// Raw image stream endpoint
router.get('/raw/:filename', serveRawFile);

// File management by ID
router.get('/:fileId', optionalAuth, getFileById);
router.put('/:fileId', optionalAuth, updateFile);
router.delete('/:fileId', optionalAuth, deleteFile);

export default router;
