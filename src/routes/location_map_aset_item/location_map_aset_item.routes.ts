import express from 'express';
import {
  getAllLocationMapAsetItem,
  getLocationMapAsetItemById,
  getLocationMapAsetItemStructure,
  searchLocationMapAsetItem,
} from '../../controllers/location_map_aset_item.controller';

const router = express.Router();

/**
 * @route   GET /api/location_map_aset_item
 * @desc    Get all location_map_aset_item records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllLocationMapAsetItem);

/**
 * @route   GET /api/location_map_aset_item/:id
 * @desc    Get a single location_map_aset_item record by ID
 * @params  id - The ID of the location_map_aset_item record (gid, id, or location_map_aset_item_id)
 * @access  Public
 */
router.get('/:id', getLocationMapAsetItemById);

/**
 * @route   GET /api/location_map_aset_item/structure
 * @desc    Get table structure/metadata for location_map_aset_item table
 * @access  Public
 */
router.get('/structure', getLocationMapAsetItemStructure);

/**
 * @route   GET /api/location_map_aset_item/search
 * @desc    Search/filter location_map_aset_item records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchLocationMapAsetItem);

export default router;

