import express from 'express';
import {
  getAllSportFacility,
  getSportFacilityById,
  getSportFacilityStructure,
  searchSportFacility,
} from '../../controllers/sport_facility.controller';

const router = express.Router();

router.get('/', getAllSportFacility);
router.get('/:id', getSportFacilityById);
router.get('/structure', getSportFacilityStructure);
router.get('/search', searchSportFacility);

export default router;

