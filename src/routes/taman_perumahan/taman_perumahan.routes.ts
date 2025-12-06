import express from 'express';
import {
  getAllTamanPerumahan,
  getTamanPerumahanById,
  getTamanPerumahanStructure,
  searchTamanPerumahan,
} from '../../controllers/taman_perumahan.controller';

const router = express.Router();

router.get('/', getAllTamanPerumahan);
router.get('/:id', getTamanPerumahanById);
router.get('/structure', getTamanPerumahanStructure);
router.get('/search', searchTamanPerumahan);

export default router;

