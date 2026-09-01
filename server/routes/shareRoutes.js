import express from 'express';
import { createShareLink, getSharedProject } from '../controllers/shareController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/project/:projectId', protect, createShareLink);
router.get('/:token', getSharedProject); // Public or permission-restricted link

export default router;
