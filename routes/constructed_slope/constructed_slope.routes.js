"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const constructed_slope_controller_1 = require("../../controllers/constructed_slope.controller");
const router = (0, express_1.Router)();
/**
 * @route   GET /api/constructed_slope
 * @desc    Get all constructed_slope records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', constructed_slope_controller_1.getAllConstructedSlope);
/**
 * @route   GET /api/constructed_slope/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', constructed_slope_controller_1.getConstructedSlopeStructure);
/**
 * @route   GET /api/constructed_slope/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', constructed_slope_controller_1.searchConstructedSlope);
/**
 * @route   GET /api/constructed_slope/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', constructed_slope_controller_1.getConstructedSlopeById);
exports.default = router;
