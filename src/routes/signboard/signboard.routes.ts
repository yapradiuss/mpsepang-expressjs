import express from 'express';
import {
  getAllSignboard,
  getSignboardById,
  getSignboardStructure,
  searchSignboard,
} from '../../controllers/signboard.controller';

const router = express.Router();

router.get('/', getAllSignboard);
router.get('/:id', getSignboardById);
router.get('/structure', getSignboardStructure);
router.get('/search', searchSignboard);

export default router;

