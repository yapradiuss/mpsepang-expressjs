import { Router } from 'express';
import {
  getAllNewsTicker,
  getActiveNewsTicker,
  getNewsTickerById,
  createNewsTicker,
  updateNewsTicker,
  deleteNewsTicker,
} from '../../controllers/news-ticker.controller';

const router = Router();

// Get all news ticker items (with pagination and filters)
router.get('/', getAllNewsTicker);

// Get active news ticker items (for public display)
router.get('/active', getActiveNewsTicker);

// Get single news ticker item by ID
router.get('/:id', getNewsTickerById);

// Create new news ticker item
router.post('/', createNewsTicker);

// Update news ticker item
router.put('/:id', updateNewsTicker);

// Delete news ticker item
router.delete('/:id', deleteNewsTicker);

export default router;

