import express from 'express';
import {
  getScenesByProject,
  createScene,
  updateScene,
  deleteScene,
  reorderScenes
} from '../controllers/sceneController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/project/:projectId', getScenesByProject);
router.post('/project/:projectId', createScene);
router.put('/reorder', reorderScenes);
router.put('/:id', updateScene);
router.delete('/:id', deleteScene);

export default router;
