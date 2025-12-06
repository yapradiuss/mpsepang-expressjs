"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jalan_kejuruteraan_controller_1 = require("../../controllers/jalan_kejuruteraan.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/jalan_kejuruteraan
 * @desc    Get all jalan_kejuruteraan records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', jalan_kejuruteraan_controller_1.getAllJalanKejuruteraan);
/**
 * @route   GET /api/jalan_kejuruteraan/:id
 * @desc    Get a single jalan_kejuruteraan record by ID
 * @params  id - The ID of the jalan_kejuruteraan record (gid, id, or jalan_kejuruteraan_id)
 * @access  Public
 */
router.get('/:id', jalan_kejuruteraan_controller_1.getJalanKejuruteraanById);
/**
 * @route   GET /api/jalan_kejuruteraan/structure
 * @desc    Get table structure/metadata for jalan_kejuruteraan table
 * @access  Public
 */
router.get('/structure', jalan_kejuruteraan_controller_1.getJalanKejuruteraanStructure);
/**
 * @route   GET /api/jalan_kejuruteraan/search
 * @desc    Search/filter jalan_kejuruteraan records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', jalan_kejuruteraan_controller_1.searchJalanKejuruteraan);
exports.default = router;
