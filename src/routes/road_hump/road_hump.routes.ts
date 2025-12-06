import express from 'express';
import {
  getAllRoadHump,
  getRoadHumpById,
  getRoadHumpStructure,
  searchRoadHump,
} from '../../controllers/road_hump.controller';

const router = express.Router();

router.get('/', getAllRoadHump);
router.get('/:id', getRoadHumpById);
router.get('/structure', getRoadHumpStructure);
router.get('/search', searchRoadHump);

export default router;

