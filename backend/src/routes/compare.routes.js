import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import { compareDocuments, getComparisonResult } from '../controllers/compare.controller.js';

const router = Router();

router.post('/compare', upload.fields([
  { name: 'projectDoc', maxCount: 1 },
  { name: 'workingDoc', maxCount: 1 }
]), compareDocuments);

router.get('/result/:id', getComparisonResult);

export default router;




