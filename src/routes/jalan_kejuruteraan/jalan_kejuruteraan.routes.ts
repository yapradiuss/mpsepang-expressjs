import express from 'express';
import {
  getAllJalanKejuruteraan,
  getJalanKejuruteraanById,
  getJalanKejuruteraanStructure,
  searchJalanKejuruteraan,
} from '../../controllers/jalan_kejuruteraan.controller';

const router = express.Router();

/**
 * @route   GET /api/jalan_kejuruteraan
 * @desc    Get all jalan_kejuruteraan records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllJalanKejuruteraan);

/**
 * @route   GET /api/jalan_kejuruteraan/:id
 * @desc    Get a single jalan_kejuruteraan record by ID
 * @params  id - The ID of the jalan_kejuruteraan record (gid, id, or jalan_kejuruteraan_id)
 * @access  Public
 */
router.get('/:id', getJalanKejuruteraanById);

/**
 * @route   GET /api/jalan_kejuruteraan/structure
 * @desc    Get table structure/metadata for jalan_kejuruteraan table
 * @access  Public
 */
router.get('/structure', getJalanKejuruteraanStructure);

/**
 * @route   GET /api/jalan_kejuruteraan/search
 * @desc    Search/filter jalan_kejuruteraan records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchJalanKejuruteraan);

export default router;

