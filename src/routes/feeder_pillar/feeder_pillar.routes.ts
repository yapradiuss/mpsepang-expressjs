import { Router } from 'express';
import {
  getAllFeederPillar,
  getFeederPillarById,
  getFeederPillarStructure,
  searchFeederPillar,
} from '../../controllers/feeder_pillar.controller';

const router = Router();

/**
 * @route   GET /api/feeder_pillar
 * @desc    Get all feeder_pillar records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllFeederPillar);

/**
 * @route   GET /api/feeder_pillar/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getFeederPillarStructure);

/**
 * @route   GET /api/feeder_pillar/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchFeederPillar);

/**
 * @route   GET /api/feeder_pillar/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getFeederPillarById);

export default router;

