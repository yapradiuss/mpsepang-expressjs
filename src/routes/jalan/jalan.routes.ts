import express from 'express';
import {
  getAllJalan,
  getJalanById,
  getJalanStructure,
  searchJalan,
} from '../../controllers/jalan.controller';

const router = express.Router();

/**
 * @route   GET /api/jalan
 * @desc    Get all jalan records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllJalan);

/**
 * @route   GET /api/jalan/:id
 * @desc    Get a single jalan record by ID
 * @params  id - The ID of the jalan record (gid, id, or jalan_id)
 * @access  Public
 */
router.get('/:id', getJalanById);

/**
 * @route   GET /api/jalan/structure
 * @desc    Get table structure/metadata for jalan table
 * @access  Public
 */
router.get('/structure', getJalanStructure);

/**
 * @route   GET /api/jalan/search
 * @desc    Search/filter jalan records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchJalan);

export default router;

