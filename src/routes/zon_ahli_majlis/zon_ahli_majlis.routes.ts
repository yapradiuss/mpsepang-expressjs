import express from 'express';
import {
  getAllZonAhliMajlis,
  getZonAhliMajlisById,
  getZonAhliMajlisStructure,
  searchZonAhliMajlis,
} from '../../controllers/zon_ahli_majlis.controller';

const router = express.Router();

router.get('/', getAllZonAhliMajlis);
router.get('/:id', getZonAhliMajlisById);
router.get('/structure', getZonAhliMajlisStructure);
router.get('/search', searchZonAhliMajlis);

export default router;

