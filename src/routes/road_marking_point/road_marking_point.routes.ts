import express from 'express';
import {
  getAllRoadMarkingPoint,
  getRoadMarkingPointById,
  getRoadMarkingPointStructure,
  searchRoadMarkingPoint,
} from '../../controllers/road_marking_point.controller';

const router = express.Router();

router.get('/', getAllRoadMarkingPoint);
router.get('/:id', getRoadMarkingPointById);
router.get('/structure', getRoadMarkingPointStructure);
router.get('/search', searchRoadMarkingPoint);

export default router;

