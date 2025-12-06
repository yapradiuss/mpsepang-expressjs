import express from 'express';
import {
  getAllSempadanDaerah,
  getSempadanDaerahById,
  getSempadanDaerahStructure,
  searchSempadanDaerah,
} from '../../controllers/sempadan_daerah.controller';

const router = express.Router();

router.get('/', getAllSempadanDaerah);
router.get('/:id', getSempadanDaerahById);
router.get('/structure', getSempadanDaerahStructure);
router.get('/search', searchSempadanDaerah);

export default router;

