import express from 'express';
import {
  getAllLokasiBanjir,
  getLokasiBanjirById,
  getLokasiBanjirStructure,
  searchLokasiBanjir,
} from '../../controllers/lokasi_banjir.controller';

const router = express.Router();

/**
 * @route   GET /api/lokasi_banjir
 * @desc    Get all lokasi_banjir records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllLokasiBanjir);

/**
 * @route   GET /api/lokasi_banjir/:id
 * @desc    Get a single lokasi_banjir record by ID
 * @params  id - The ID of the lokasi_banjir record (gid, id, or lokasi_banjir_id)
 * @access  Public
 */
router.get('/:id', getLokasiBanjirById);

/**
 * @route   GET /api/lokasi_banjir/structure
 * @desc    Get table structure/metadata for lokasi_banjir table
 * @access  Public
 */
router.get('/structure', getLokasiBanjirStructure);

/**
 * @route   GET /api/lokasi_banjir/search
 * @desc    Search/filter lokasi_banjir records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchLokasiBanjir);

export default router;

