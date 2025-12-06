"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const lokasi_banjir_controller_1 = require("../../controllers/lokasi_banjir.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/lokasi_banjir
 * @desc    Get all lokasi_banjir records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', lokasi_banjir_controller_1.getAllLokasiBanjir);
/**
 * @route   GET /api/lokasi_banjir/:id
 * @desc    Get a single lokasi_banjir record by ID
 * @params  id - The ID of the lokasi_banjir record (gid, id, or lokasi_banjir_id)
 * @access  Public
 */
router.get('/:id', lokasi_banjir_controller_1.getLokasiBanjirById);
/**
 * @route   GET /api/lokasi_banjir/structure
 * @desc    Get table structure/metadata for lokasi_banjir table
 * @access  Public
 */
router.get('/structure', lokasi_banjir_controller_1.getLokasiBanjirStructure);
/**
 * @route   GET /api/lokasi_banjir/search
 * @desc    Search/filter lokasi_banjir records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', lokasi_banjir_controller_1.searchLokasiBanjir);
exports.default = router;
