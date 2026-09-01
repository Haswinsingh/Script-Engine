import express from 'express';
import {
  getStoryBeatsByProject,
  createStoryBeat,
  updateStoryBeat,
  deleteStoryBeat
} from '../controllers/storyController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/project/:projectId', getStoryBeatsByProject);
router.post('/project/:projectId', createStoryBeat);
router.put('/:id', updateStoryBeat);
router.delete('/:id', deleteStoryBeat);

export default router;
