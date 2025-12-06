import { Router } from 'express';
import {
  getAllChartingKm,
  getChartingKmById,
  getChartingKmStructure,
  searchChartingKm,
} from '../../controllers/charting_km.controller';

const router = Router();

/**
 * @route   GET /api/charting_km
 * @desc    Get all charting_km records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllChartingKm);

/**
 * @route   GET /api/charting_km/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getChartingKmStructure);

/**
 * @route   GET /api/charting_km/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchChartingKm);

/**
 * @route   GET /api/charting_km/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getChartingKmById);

export default router;

