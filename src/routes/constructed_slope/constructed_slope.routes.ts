import { Router } from 'express';
import {
  getAllConstructedSlope,
  getConstructedSlopeById,
  getConstructedSlopeStructure,
  searchConstructedSlope,
} from '../../controllers/constructed_slope.controller';

const router = Router();

/**
 * @route   GET /api/constructed_slope
 * @desc    Get all constructed_slope records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllConstructedSlope);

/**
 * @route   GET /api/constructed_slope/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getConstructedSlopeStructure);

/**
 * @route   GET /api/constructed_slope/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchConstructedSlope);

/**
 * @route   GET /api/constructed_slope/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getConstructedSlopeById);

export default router;

