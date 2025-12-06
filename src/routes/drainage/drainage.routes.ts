import express from 'express';
import {
  getAllDrainage,
  getDrainageById,
  getDrainageStructure,
  searchDrainage,
} from '../../controllers/drainage.controller';

const router = express.Router();

/**
 * @route   GET /api/drainage
 * @desc    Get all drainage records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllDrainage);

/**
 * @route   GET /api/drainage/:id
 * @desc    Get a single drainage record by ID
 * @params  id - The ID of the drainage record (gid, id, drainage_id, or objectid)
 * @access  Public
 */
router.get('/:id', getDrainageById);

/**
 * @route   GET /api/drainage/structure
 * @desc    Get table structure/metadata for drainage table
 * @access  Public
 */
router.get('/structure', getDrainageStructure);

/**
 * @route   GET /api/drainage/search
 * @desc    Search/filter drainage records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchDrainage);

export default router;

