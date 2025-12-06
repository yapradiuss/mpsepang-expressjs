"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const location_map_aset_controller_1 = require("../../controllers/location_map_aset.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/location_map_aset
 * @desc    Get all location_map_aset records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', location_map_aset_controller_1.getAllLocationMapAset);
/**
 * @route   GET /api/location_map_aset/:id
 * @desc    Get a single location_map_aset record by ID
 * @params  id - The ID of the location_map_aset record (gid, id, or location_map_aset_id)
 * @access  Public
 */
router.get('/:id', location_map_aset_controller_1.getLocationMapAsetById);
/**
 * @route   GET /api/location_map_aset/structure
 * @desc    Get table structure/metadata for location_map_aset table
 * @access  Public
 */
router.get('/structure', location_map_aset_controller_1.getLocationMapAsetStructure);
/**
 * @route   GET /api/location_map_aset/search
 * @desc    Search/filter location_map_aset records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', location_map_aset_controller_1.searchLocationMapAset);
exports.default = router;
