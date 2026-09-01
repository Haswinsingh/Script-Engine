import express from 'express';
import { getScriptByProject, saveScript } from '../controllers/scriptController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/project/:projectId', getScriptByProject);
router.put('/project/:projectId', saveScript);

export default router;
