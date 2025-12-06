const express = require('express');
const router = express.Router();
const {
  getAllCCTV,
  getCCTVById,
  getCCTVStructure,
  searchCCTV,
} = require('../../controllers/cctv.controller');

/**
 * @route   GET /api/cctv
 * @desc    Get all cctv records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllCCTV);

/**
 * @route   GET /api/cctv/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getCCTVStructure);

/**
 * @route   GET /api/cctv/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchCCTV);

/**
 * @route   GET /api/cctv/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getCCTVById);

module.exports = router;

