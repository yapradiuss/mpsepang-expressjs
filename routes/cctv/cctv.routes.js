"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const cctv_controller_1 = require("../../controllers/cctv.controller");
const router = (0, express_1.Router)();
/**
 * @route   GET /api/cctv
 * @desc    Get all cctv records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', cctv_controller_1.getAllCCTV);
/**
 * @route   GET /api/cctv/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', cctv_controller_1.getCCTVStructure);
/**
 * @route   GET /api/cctv/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', cctv_controller_1.searchCCTV);
/**
 * @route   GET /api/cctv/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', cctv_controller_1.getCCTVById);
exports.default = router;
