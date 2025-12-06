import express from 'express';
import {
  getAllNdcdb20,
  getNdcdb20ById,
  getNdcdb20Structure,
  searchNdcdb20,
} from '../../controllers/ndcdb20.controller';

const router = express.Router();

/**
 * @route   GET /api/ndcdb20
 * @desc    Get all ndcdb20 records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', getAllNdcdb20);

/**
 * @route   GET /api/ndcdb20/:id
 * @desc    Get a single ndcdb20 record by ID
 * @params  id - The ID of the ndcdb20 record (gid, id, or ndcdb20_id)
 * @access  Public
 */
router.get('/:id', getNdcdb20ById);

/**
 * @route   GET /api/ndcdb20/structure
 * @desc    Get table structure/metadata for ndcdb20 table
 * @access  Public
 */
router.get('/structure', getNdcdb20Structure);

/**
 * @route   GET /api/ndcdb20/search
 * @desc    Search/filter ndcdb20 records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', searchNdcdb20);

export default router;

