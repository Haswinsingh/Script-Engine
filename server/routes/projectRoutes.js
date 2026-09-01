import express from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  restoreProject,
  permanentDeleteProject,
  createFromTemplate
} from '../controllers/projectController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/', getProjects);
router.post('/', createProject);
router.post('/use-template', createFromTemplate);
router.get('/:id', getProjectById);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);
router.post('/:id/restore', restoreProject);
router.delete('/:id/permanent', permanentDeleteProject);

export default router;
