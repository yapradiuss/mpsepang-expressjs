"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const gtnh_semasa_controller_1 = require("../../controllers/gtnh_semasa.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/gtnh_semasa
 * @desc    Get all gtnh_semasa records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', gtnh_semasa_controller_1.getAllGtnhSemasa);
/**
 * @route   GET /api/gtnh_semasa/:id
 * @desc    Get a single gtnh_semasa record by ID
 * @params  id - The ID of the gtnh_semasa record (gid, id, or gtnh_semasa_id)
 * @access  Public
 */
router.get('/:id', gtnh_semasa_controller_1.getGtnhSemasaById);
/**
 * @route   GET /api/gtnh_semasa/structure
 * @desc    Get table structure/metadata for gtnh_semasa table
 * @access  Public
 */
router.get('/structure', gtnh_semasa_controller_1.getGtnhSemasaStructure);
/**
 * @route   GET /api/gtnh_semasa/search
 * @desc    Search/filter gtnh_semasa records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', gtnh_semasa_controller_1.searchGtnhSemasa);
exports.default = router;
