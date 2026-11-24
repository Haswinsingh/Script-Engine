import express from 'express';
import {
  getCategories,
  searchScripts,
  getSuggestions,
  getDiscoveryHome,
  getScriptDetails,
  saveScriptReference,
  getSavedScripts,
  removeSavedScript,
  updateSavedScript,
  importScriptToProject
} from '../controllers/scriptDiscoveryController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public discovery endpoints (with optional auth for saving search history)
router.get('/categories', getCategories);
router.get('/search', optionalAuth, searchScripts);
router.get('/suggestions', getSuggestions);
router.get('/home', getDiscoveryHome);
router.get('/script/:id', getScriptDetails);

// User script library & actions (protected)
router.post('/save', protect, saveScriptReference);
router.get('/saved', protect, getSavedScripts);
router.delete('/saved/:id', protect, removeSavedScript);
router.patch('/saved/:id', protect, updateSavedScript);
router.post('/import/:id', protect, importScriptToProject);

export default router;
