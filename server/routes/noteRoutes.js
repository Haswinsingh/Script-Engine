import express from 'express';
import { getNotesByProject, createNote, updateNote, deleteNote } from '../controllers/noteController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/project/:projectId', getNotesByProject);
router.post('/project/:projectId', createNote);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);

export default router;
