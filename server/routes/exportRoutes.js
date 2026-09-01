import express from 'express';
import { exportPDF, exportTXT } from '../controllers/exportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/pdf', exportPDF);
router.get('/pdf', exportPDF);
router.get('/pdf/:projectId', exportPDF);
router.post('/txt', exportTXT);
router.get('/txt', exportTXT);

export default router;
