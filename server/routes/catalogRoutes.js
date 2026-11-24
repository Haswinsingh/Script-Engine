import express from 'express';
import {
  getCatalogItems,
  getCatalogItemById,
  createCatalogItem,
  updateCatalogItem,
  deleteCatalogItem,
  bulkDeleteCatalogItems,
  importCatalogItems,
  getCatalogReports
} from '../controllers/catalogController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router({ mergeParams: true });

router.use(protect);

router.get('/reports', getCatalogReports);
router.post('/bulk-delete', bulkDeleteCatalogItems);
router.post('/import', importCatalogItems);

router.get('/', getCatalogItems);
router.post('/', createCatalogItem);
router.get('/:itemId', getCatalogItemById);
router.put('/:itemId', updateCatalogItem);
router.delete('/:itemId', deleteCatalogItem);

export default router;

