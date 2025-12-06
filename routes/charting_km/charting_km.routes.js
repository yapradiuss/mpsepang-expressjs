"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const charting_km_controller_1 = require("../../controllers/charting_km.controller");
const router = (0, express_1.Router)();
/**
 * @route   GET /api/charting_km
 * @desc    Get all charting_km records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', charting_km_controller_1.getAllChartingKm);
/**
 * @route   GET /api/charting_km/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', charting_km_controller_1.getChartingKmStructure);
/**
 * @route   GET /api/charting_km/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', charting_km_controller_1.searchChartingKm);
/**
 * @route   GET /api/charting_km/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', charting_km_controller_1.getChartingKmById);
exports.default = router;
