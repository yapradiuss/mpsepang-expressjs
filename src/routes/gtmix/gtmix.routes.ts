import express from 'express';
import {
  getAllGtmix,
  getGtmixById,
  getGtmixStructure,
  searchGtmix,
} from '../../controllers/gtmix.controller';

const router = express.Router();

/**
 * @route   GET /api/gtmix
 * @desc    Get all gtmix records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllGtmix);

/**
 * @route   GET /api/gtmix/:id
 * @desc    Get a single gtmix record by ID
 * @params  id - The ID of the gtmix record (gid, id, or gtmix_id)
 * @access  Public
 */
router.get('/:id', getGtmixById);

/**
 * @route   GET /api/gtmix/structure
 * @desc    Get table structure/metadata for gtmix table
 * @access  Public
 */
router.get('/structure', getGtmixStructure);

/**
 * @route   GET /api/gtmix/search
 * @desc    Search/filter gtmix records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchGtmix);

export default router;

