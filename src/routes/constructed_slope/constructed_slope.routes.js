const express = require('express');
const router = express.Router();
const {
  getAllConstructedSlope,
  getConstructedSlopeById,
  getConstructedSlopeStructure,
  searchConstructedSlope,
} = require('../../controllers/constructed_slope.controller');

/**
 * @route   GET /api/constructed_slope
 * @desc    Get all constructed_slope records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllConstructedSlope);

/**
 * @route   GET /api/constructed_slope/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getConstructedSlopeStructure);

/**
 * @route   GET /api/constructed_slope/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchConstructedSlope);

/**
 * @route   GET /api/constructed_slope/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getConstructedSlopeById);

module.exports = router;

