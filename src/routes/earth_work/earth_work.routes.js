const express = require('express');
const router = express.Router();
const {
  getAllEarthWork,
  getEarthWorkById,
  getEarthWorkStructure,
  searchEarthWork,
} = require('../../controllers/earth_work.controller');

/**
 * @route   GET /api/earth_work
 * @desc    Get all earth_work records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllEarthWork);

/**
 * @route   GET /api/earth_work/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getEarthWorkStructure);

/**
 * @route   GET /api/earth_work/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchEarthWork);

/**
 * @route   GET /api/earth_work/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getEarthWorkById);

module.exports = router;

