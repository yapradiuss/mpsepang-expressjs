import express from 'express';
import {
  getAllLocationMapAset,
  getLocationMapAsetById,
  getLocationMapAsetStructure,
  searchLocationMapAset,
} from '../../controllers/location_map_aset.controller';

const router = express.Router();

/**
 * @route   GET /api/location_map_aset
 * @desc    Get all location_map_aset records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllLocationMapAset);

/**
 * @route   GET /api/location_map_aset/:id
 * @desc    Get a single location_map_aset record by ID
 * @params  id - The ID of the location_map_aset record (gid, id, or location_map_aset_id)
 * @access  Public
 */
router.get('/:id', getLocationMapAsetById);

/**
 * @route   GET /api/location_map_aset/structure
 * @desc    Get table structure/metadata for location_map_aset table
 * @access  Public
 */
router.get('/structure', getLocationMapAsetStructure);

/**
 * @route   GET /api/location_map_aset/search
 * @desc    Search/filter location_map_aset records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchLocationMapAset);

export default router;

