"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const earth_work_controller_1 = require("../../controllers/earth_work.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/earth_work
 * @desc    Get all earth_work records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', earth_work_controller_1.getAllEarthWork);
/**
 * @route   GET /api/earth_work/:id
 * @desc    Get a single earth_work record by ID
 * @params  id - The ID of the earth_work record (gid, id, or earth_work_id)
 * @access  Public
 */
router.get('/:id', earth_work_controller_1.getEarthWorkById);
/**
 * @route   GET /api/earth_work/structure
 * @desc    Get table structure/metadata for earth_work table
 * @access  Public
 */
router.get('/structure', earth_work_controller_1.getEarthWorkStructure);
/**
 * @route   GET /api/earth_work/search
 * @desc    Search/filter earth_work records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', earth_work_controller_1.searchEarthWork);
exports.default = router;
