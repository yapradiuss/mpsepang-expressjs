"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const drainage_controller_1 = require("../../controllers/drainage.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/drainage
 * @desc    Get all drainage records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', drainage_controller_1.getAllDrainage);
/**
 * @route   GET /api/drainage/:id
 * @desc    Get a single drainage record by ID
 * @params  id - The ID of the drainage record (gid, id, drainage_id, or objectid)
 * @access  Public
 */
router.get('/:id', drainage_controller_1.getDrainageById);
/**
 * @route   GET /api/drainage/structure
 * @desc    Get table structure/metadata for drainage table
 * @access  Public
 */
router.get('/structure', drainage_controller_1.getDrainageStructure);
/**
 * @route   GET /api/drainage/search
 * @desc    Search/filter drainage records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', drainage_controller_1.searchDrainage);
exports.default = router;
