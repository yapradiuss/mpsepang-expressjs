import express from 'express';
import {
  getAllRoadMedian,
  getRoadMedianById,
  getRoadMedianStructure,
  searchRoadMedian,
} from '../../controllers/road_median.controller';

const router = express.Router();

router.get('/', getAllRoadMedian);
router.get('/:id', getRoadMedianById);
router.get('/structure', getRoadMedianStructure);
router.get('/search', searchRoadMedian);

export default router;

