import express from 'express';
import {
  getPeople,
  getPersonById,
  createPerson,
  updatePerson,
  deletePerson,
  bulkDeletePeople,
  assignCharacterToActor,
  getCallSheetData,
  getPeopleReports,
  importPeople
} from '../controllers/peopleController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router({ mergeParams: true });

router.use(protect);

router.get('/reports', getPeopleReports);
router.get('/call-sheet', getCallSheetData);
router.get('/callsheet', getCallSheetData);
router.post('/character-assignment', assignCharacterToActor);
router.post('/bulk-delete', bulkDeletePeople);
router.post('/import', importPeople);

router.get('/', getPeople);
router.post('/', createPerson);
router.get('/:personId', getPersonById);
router.put('/:personId', updatePerson);
router.delete('/:personId', deletePerson);

export default router;
