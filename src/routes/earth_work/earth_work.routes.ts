import express from 'express';
import {
  getAllEarthWork,
  getEarthWorkById,
  getEarthWorkStructure,
  searchEarthWork,
} from '../../controllers/earth_work.controller';

const router = express.Router();

/**
 * @route   GET /api/earth_work
 * @desc    Get all earth_work records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllEarthWork);

/**
 * @route   GET /api/earth_work/:id
 * @desc    Get a single earth_work record by ID
 * @params  id - The ID of the earth_work record (gid, id, or earth_work_id)
 * @access  Public
 */
router.get('/:id', getEarthWorkById);

/**
 * @route   GET /api/earth_work/structure
 * @desc    Get table structure/metadata for earth_work table
 * @access  Public
 */
router.get('/structure', getEarthWorkStructure);

/**
 * @route   GET /api/earth_work/search
 * @desc    Search/filter earth_work records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchEarthWork);

export default router;

