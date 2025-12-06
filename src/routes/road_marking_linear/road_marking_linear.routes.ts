import express from 'express';
import {
  getAllRoadMarkingLinear,
  getRoadMarkingLinearById,
  getRoadMarkingLinearStructure,
  searchRoadMarkingLinear,
} from '../../controllers/road_marking_linear.controller';

const router = express.Router();

router.get('/', getAllRoadMarkingLinear);
router.get('/:id', getRoadMarkingLinearById);
router.get('/structure', getRoadMarkingLinearStructure);
router.get('/search', searchRoadMarkingLinear);

export default router;

