"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const blok_perancangan_controller_1 = require("../../controllers/blok_perancangan.controller");
const router = (0, express_1.Router)();
/**
 * @route   GET /api/blok_perancangan
 * @desc    Get all blok_perancangan records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', blok_perancangan_controller_1.getAllBlokPerancangan);
/**
 * @route   GET /api/blok_perancangan/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', blok_perancangan_controller_1.getBlokPerancanganStructure);
/**
 * @route   GET /api/blok_perancangan/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', blok_perancangan_controller_1.searchBlokPerancangan);
/**
 * @route   GET /api/blok_perancangan/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', blok_perancangan_controller_1.getBlokPerancanganById);
exports.default = router;
