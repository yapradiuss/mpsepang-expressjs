"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const gtmix_controller_1 = require("../../controllers/gtmix.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/gtmix
 * @desc    Get all gtmix records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', gtmix_controller_1.getAllGtmix);
/**
 * @route   GET /api/gtmix/:id
 * @desc    Get a single gtmix record by ID
 * @params  id - The ID of the gtmix record (gid, id, or gtmix_id)
 * @access  Public
 */
router.get('/:id', gtmix_controller_1.getGtmixById);
/**
 * @route   GET /api/gtmix/structure
 * @desc    Get table structure/metadata for gtmix table
 * @access  Public
 */
router.get('/structure', gtmix_controller_1.getGtmixStructure);
/**
 * @route   GET /api/gtmix/search
 * @desc    Search/filter gtmix records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', gtmix_controller_1.searchGtmix);
exports.default = router;
