import express from 'express';
import {
  getAllNdcdb23,
  getNdcdb23ById,
  getNdcdb23Structure,
  searchNdcdb23,
} from '../../controllers/ndcdb23.controller';

const router = express.Router();

/**
 * @route   GET /api/ndcdb23
 * @desc    Get all ndcdb23 records (NO PAGINATION - returns all data)
 * @query   sortBy, sortOrder (optional)
 * @access  Public
 */
router.get('/', getAllNdcdb23);

/**
 * @route   GET /api/ndcdb23/structure
 * @desc    Get table structure/metadata for ndcdb23 table
 * @access  Public
 */
router.get('/structure', getNdcdb23Structure);

/**
 * @route   GET /api/ndcdb23/search
 * @desc    Search/filter ndcdb23 records (NO PAGINATION - returns all matching results)
 * @query   field, value (required)
 * @access  Public
 */
router.get('/search', searchNdcdb23);

/**
 * @route   GET /api/ndcdb23/:id
 * @desc    Get a single ndcdb23 record by ID
 * @params  id - The ID of the ndcdb23 record (gid, id, or ndcdb23_id)
 * @access  Public
 */
router.get('/:id', getNdcdb23ById);

export default router;

