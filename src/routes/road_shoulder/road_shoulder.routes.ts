import express from 'express';
import {
  getAllRoadShoulder,
  getRoadShoulderById,
  getRoadShoulderStructure,
  searchRoadShoulder,
} from '../../controllers/road_shoulder.controller';

const router = express.Router();

router.get('/', getAllRoadShoulder);
router.get('/:id', getRoadShoulderById);
router.get('/structure', getRoadShoulderStructure);
router.get('/search', searchRoadShoulder);

export default router;

