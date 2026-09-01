import express from 'express';
import {
  getCharactersByProject,
  createCharacter,
  updateCharacter,
  deleteCharacter,
  generateAICharacter
} from '../controllers/characterController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/project/:projectId', getCharactersByProject);
router.post('/project/:projectId', createCharacter);
router.post('/generate-ai', generateAICharacter);
router.put('/:id', updateCharacter);
router.delete('/:id', deleteCharacter);

export default router;
