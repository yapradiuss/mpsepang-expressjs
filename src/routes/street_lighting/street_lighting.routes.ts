import express from 'express';
import {
  getAllStreetLighting,
  getStreetLightingById,
  getStreetLightingStructure,
  searchStreetLighting,
} from '../../controllers/street_lighting.controller';

const router = express.Router();

router.get('/', getAllStreetLighting);
router.get('/:id', getStreetLightingById);
router.get('/structure', getStreetLightingStructure);
router.get('/search', searchStreetLighting);

export default router;

