import express from 'express';
import {
  getAllPasarAwam,
  getPasarAwamById,
  getPasarAwamStructure,
  searchPasarAwam,
} from '../../controllers/pasar_malam.controller';

const router = express.Router();

router.get('/', getAllPasarAwam);
router.get('/:id', getPasarAwamById);
router.get('/structure', getPasarAwamStructure);
router.get('/search', searchPasarAwam);

export default router;

