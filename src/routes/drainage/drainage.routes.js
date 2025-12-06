const express = require('express');
const router = express.Router();
const {
  getAllDrainage,
  getDrainageById,
  getDrainageStructure,
  searchDrainage,
} = require('../../controllers/drainage.controller');

/**
 * @route   GET /api/drainage
 * @desc    Get all drainage records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllDrainage);

/**
 * @route   GET /api/drainage/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getDrainageStructure);

/**
 * @route   GET /api/drainage/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchDrainage);

/**
 * @route   GET /api/drainage/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getDrainageById);

module.exports = router;

