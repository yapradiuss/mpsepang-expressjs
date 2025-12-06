"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const location_map_aset_item_controller_1 = require("../../controllers/location_map_aset_item.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/location_map_aset_item
 * @desc    Get all location_map_aset_item records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', location_map_aset_item_controller_1.getAllLocationMapAsetItem);
/**
 * @route   GET /api/location_map_aset_item/:id
 * @desc    Get a single location_map_aset_item record by ID
 * @params  id - The ID of the location_map_aset_item record (gid, id, or location_map_aset_item_id)
 * @access  Public
 */
router.get('/:id', location_map_aset_item_controller_1.getLocationMapAsetItemById);
/**
 * @route   GET /api/location_map_aset_item/structure
 * @desc    Get table structure/metadata for location_map_aset_item table
 * @access  Public
 */
router.get('/structure', location_map_aset_item_controller_1.getLocationMapAsetItemStructure);
/**
 * @route   GET /api/location_map_aset_item/search
 * @desc    Search/filter location_map_aset_item records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', location_map_aset_item_controller_1.searchLocationMapAsetItem);
exports.default = router;
