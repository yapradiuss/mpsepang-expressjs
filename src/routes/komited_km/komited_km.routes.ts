import express from 'express';
import {
  getAllKomitedKm,
  getKomitedKmById,
  getKomitedKmStructure,
  searchKomitedKm,
} from '../../controllers/komited_km.controller';

const router = express.Router();

/**
 * @route   GET /api/komited_km
 * @desc    Get all komited_km records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllKomitedKm);

/**
 * @route   GET /api/komited_km/:id
 * @desc    Get a single komited_km record by ID
 * @params  id - The ID of the komited_km record (gid, id, or komited_km_id)
 * @access  Public
 */
router.get('/:id', getKomitedKmById);

/**
 * @route   GET /api/komited_km/structure
 * @desc    Get table structure/metadata for komited_km table
 * @access  Public
 */
router.get('/structure', getKomitedKmStructure);

/**
 * @route   GET /api/komited_km/search
 * @desc    Search/filter komited_km records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchKomitedKm);

export default router;

