import express from 'express';
import {
  getAllGtnhSemasa,
  getGtnhSemasaById,
  getGtnhSemasaStructure,
  searchGtnhSemasa,
} from '../../controllers/gtnh_semasa.controller';

const router = express.Router();

/**
 * @route   GET /api/gtnh_semasa
 * @desc    Get all gtnh_semasa records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllGtnhSemasa);

/**
 * @route   GET /api/gtnh_semasa/:id
 * @desc    Get a single gtnh_semasa record by ID
 * @params  id - The ID of the gtnh_semasa record (gid, id, or gtnh_semasa_id)
 * @access  Public
 */
router.get('/:id', getGtnhSemasaById);

/**
 * @route   GET /api/gtnh_semasa/structure
 * @desc    Get table structure/metadata for gtnh_semasa table
 * @access  Public
 */
router.get('/structure', getGtnhSemasaStructure);

/**
 * @route   GET /api/gtnh_semasa/search
 * @desc    Search/filter gtnh_semasa records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchGtnhSemasa);

export default router;

