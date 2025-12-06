"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const komited_km_controller_1 = require("../../controllers/komited_km.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/komited_km
 * @desc    Get all komited_km records with pagination
 * @query   page, limit, sortBy, sortOrder
 * @access  Public
 */
router.get('/', komited_km_controller_1.getAllKomitedKm);
/**
 * @route   GET /api/komited_km/:id
 * @desc    Get a single komited_km record by ID
 * @params  id - The ID of the komited_km record (gid, id, or komited_km_id)
 * @access  Public
 */
router.get('/:id', komited_km_controller_1.getKomitedKmById);
/**
 * @route   GET /api/komited_km/structure
 * @desc    Get table structure/metadata for komited_km table
 * @access  Public
 */
router.get('/structure', komited_km_controller_1.getKomitedKmStructure);
/**
 * @route   GET /api/komited_km/search
 * @desc    Search/filter komited_km records
 * @query   field, value, page, limit
 * @access  Public
 */
router.get('/search', komited_km_controller_1.searchKomitedKm);
exports.default = router;
