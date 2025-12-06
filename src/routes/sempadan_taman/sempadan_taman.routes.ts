import express from 'express';
import {
  getAllSempadanTaman,
  getSempadanTamanById,
  getSempadanTamanStructure,
  searchSempadanTaman,
} from '../../controllers/sempadan_taman.controller';

const router = express.Router();

/**
 * @route   GET /api/sempadan_taman
 * @desc    Get all sempadan_taman records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllSempadanTaman);

/**
 * @route   GET /api/sempadan_taman/:id
 * @desc    Get a single sempadan_taman record by ID
 * @params  id - The ID of the sempadan_taman record (gid, id, or sempadan_taman_id)
 * @access  Public
 */
router.get('/:id', getSempadanTamanById);

/**
 * @route   GET /api/sempadan_taman/structure
 * @desc    Get table structure/metadata for sempadan_taman table
 * @access  Public
 */
router.get('/structure', getSempadanTamanStructure);

/**
 * @route   GET /api/sempadan_taman/search
 * @desc    Search/filter sempadan_taman records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchSempadanTaman);

export default router;

