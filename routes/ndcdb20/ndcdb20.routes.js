"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ndcdb20_controller_1 = require("../../controllers/ndcdb20.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/ndcdb20
 * @desc    Get all ndcdb20 records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', ndcdb20_controller_1.getAllNdcdb20);
/**
 * @route   GET /api/ndcdb20/:id
 * @desc    Get a single ndcdb20 record by ID
 * @params  id - The ID of the ndcdb20 record (gid, id, or ndcdb20_id)
 * @access  Public
 */
router.get('/:id', ndcdb20_controller_1.getNdcdb20ById);
/**
 * @route   GET /api/ndcdb20/structure
 * @desc    Get table structure/metadata for ndcdb20 table
 * @access  Public
 */
router.get('/structure', ndcdb20_controller_1.getNdcdb20Structure);
/**
 * @route   GET /api/ndcdb20/search
 * @desc    Search/filter ndcdb20 records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', ndcdb20_controller_1.searchNdcdb20);
exports.default = router;
