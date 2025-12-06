const { Router } = require('express');
const {
  getAllBridge,
  getBridgeById,
  getBridgeStructure,
  searchBridge,
} = require('../../controllers/bridge.controller');

const router = Router();

/**
 * @route   GET /api/bridge
 * @desc    Get all bridge records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllBridge);

/**
 * @route   GET /api/bridge/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', getBridgeStructure);

/**
 * @route   GET /api/bridge/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', searchBridge);

/**
 * @route   GET /api/bridge/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', getBridgeById);

module.exports = router;

