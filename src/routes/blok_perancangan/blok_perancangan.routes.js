const express = require('express');
const {
  getAllBlokPerancangan,
  getBlokPerancanganById,
  getBlokPerancanganStructure,
  searchBlokPerancangan,
} = require('../../controllers/blok_perancangan.controller');

const router = express.Router();

/**
 * @route   GET /api/blok_perancangan
 * @desc    Get all blok_perancangan records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllBlokPerancangan);

/**
 * @route   GET /api/blok_perancangan/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getBlokPerancanganStructure);

/**
 * @route   GET /api/blok_perancangan/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchBlokPerancangan);

/**
 * @route   GET /api/blok_perancangan/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getBlokPerancanganById);

module.exports = router;

