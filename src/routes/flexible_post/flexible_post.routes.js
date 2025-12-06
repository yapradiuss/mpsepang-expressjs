const express = require('express');
const router = express.Router();
const {
  getAllFlexiblePost,
  getFlexiblePostById,
  getFlexiblePostStructure,
  searchFlexiblePost,
} = require('../../controllers/flexible_post.controller');

/**
 * @route   GET /api/flexible_post
 * @desc    Get all flexible_post records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllFlexiblePost);

/**
 * @route   GET /api/flexible_post/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getFlexiblePostStructure);

/**
 * @route   GET /api/flexible_post/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchFlexiblePost);

/**
 * @route   GET /api/flexible_post/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getFlexiblePostById);

module.exports = router;
