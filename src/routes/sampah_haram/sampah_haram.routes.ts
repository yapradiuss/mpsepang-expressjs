import express from 'express';
import {
  getAllSampahHaram,
  getSampahHaramById,
  getSampahHaramStructure,
  searchSampahHaram,
} from '../../controllers/sampah_haram.controller';

const router = express.Router();

router.get('/', getAllSampahHaram);
router.get('/:id', getSampahHaramById);
router.get('/structure', getSampahHaramStructure);
router.get('/search', searchSampahHaram);

export default router;

