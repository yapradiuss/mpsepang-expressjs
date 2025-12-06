import { Router } from 'express';
import {
  getAllEkompaunMpsp,
  getEkompaunMpspById,
  getEkompaunMpspStructure,
  getEkompaunMpspByYear,
  getJenisKompaunTypes,
  getJenisKompaunTypesByYear,
  searchEkompaunMpsp,
  getEkompaunMpspSummary2025,
} from '../../controllers/ekompaun_mpsp.controller';

const router = Router();

/**
 * @route   GET /api/ekompaun_mpsp
 * @desc    Get all ekompaun_mpsp records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllEkompaunMpsp);

/**
 * @route   GET /api/ekompaun_mpsp/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getEkompaunMpspStructure);

/**
 * @route   GET /api/ekompaun_mpsp/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchEkompaunMpsp);

/**
 * @route   GET /api/ekompaun_mpsp/year/:year
 * @desc    Get records filtered by year
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/year/:year', getEkompaunMpspByYear);

/**
 * @route   GET /api/ekompaun_mpsp/jenis-kompaun
 * @desc    Get distinct jenis kompaun types with counts
 * @access  Public (Read-only)
 */
router.get('/jenis-kompaun', getJenisKompaunTypes);

/**
 * @route   GET /api/ekompaun_mpsp/jenis-kompaun/year/:year
 * @desc    Get distinct jenis kompaun types filtered by year with counts
 * @access  Public (Read-only)
 */
router.get('/jenis-kompaun/year/:year', getJenisKompaunTypesByYear);

/**
 * @route   GET /api/ekompaun_mpsp/summary/2025
 * @desc    Get summary totals for year 2025 grouped by jenis kompaun (returns only total numbers)
 * @access  Public (Read-only)
 */
router.get('/summary/2025', getEkompaunMpspSummary2025);

/**
 * @route   GET /api/ekompaun_mpsp/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getEkompaunMpspById);

export default router;

