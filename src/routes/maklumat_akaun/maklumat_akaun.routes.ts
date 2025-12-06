import { Router } from 'express';
import {
  getAllMaklumatAkaun,
  getMaklumatAkaunById,
  getMaklumatAkaunStructure,
  searchMaklumatAkaun,
  getTaxAnalytics,
} from '../../controllers/maklumat_akaun.controller';

const router = Router();

/**
 * @route   GET /api/maklumat_akaun
 * @desc    Get all maklumat_akaun records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllMaklumatAkaun);

/**
 * @route   GET /api/maklumat_akaun/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getMaklumatAkaunStructure);

/**
 * @route   GET /api/maklumat_akaun/analytics
 * @desc    Get tax analytics aggregation for tax analytics widget
 * @access  Public (Read-only)
 */
router.get('/analytics', getTaxAnalytics);

/**
 * @route   GET /api/maklumat_akaun/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchMaklumatAkaun);

/**
 * @route   GET /api/maklumat_akaun/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getMaklumatAkaunById);

export default router;

