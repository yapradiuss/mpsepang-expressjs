"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jalan_controller_1 = require("../../controllers/jalan.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/jalan
 * @desc    Get all jalan records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', jalan_controller_1.getAllJalan);
/**
 * @route   GET /api/jalan/:id
 * @desc    Get a single jalan record by ID
 * @params  id - The ID of the jalan record (gid, id, or jalan_id)
 * @access  Public
 */
router.get('/:id', jalan_controller_1.getJalanById);
/**
 * @route   GET /api/jalan/structure
 * @desc    Get table structure/metadata for jalan table
 * @access  Public
 */
router.get('/structure', jalan_controller_1.getJalanStructure);
/**
 * @route   GET /api/jalan/search
 * @desc    Search/filter jalan records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', jalan_controller_1.searchJalan);
exports.default = router;
