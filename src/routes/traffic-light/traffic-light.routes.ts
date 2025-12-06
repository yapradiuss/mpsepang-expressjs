import express from 'express';
import {
  getAllTrafficLight,
  getTrafficLightById,
  getTrafficLightStructure,
  searchTrafficLight,
} from '../../controllers/traffic_light.controller';

const router = express.Router();

router.get('/', getAllTrafficLight);
router.get('/:id', getTrafficLightById);
router.get('/structure', getTrafficLightStructure);
router.get('/search', searchTrafficLight);

export default router;

