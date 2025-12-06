"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const sempadan_taman_controller_1 = require("../../controllers/sempadan_taman.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/sempadan_taman
 * @desc    Get all sempadan_taman records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', sempadan_taman_controller_1.getAllSempadanTaman);
/**
 * @route   GET /api/sempadan_taman/:id
 * @desc    Get a single sempadan_taman record by ID
 * @params  id - The ID of the sempadan_taman record (gid, id, or sempadan_taman_id)
 * @access  Public
 */
router.get('/:id', sempadan_taman_controller_1.getSempadanTamanById);
/**
 * @route   GET /api/sempadan_taman/structure
 * @desc    Get table structure/metadata for sempadan_taman table
 * @access  Public
 */
router.get('/structure', sempadan_taman_controller_1.getSempadanTamanStructure);
/**
 * @route   GET /api/sempadan_taman/search
 * @desc    Search/filter sempadan_taman records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', sempadan_taman_controller_1.searchSempadanTaman);
exports.default = router;
