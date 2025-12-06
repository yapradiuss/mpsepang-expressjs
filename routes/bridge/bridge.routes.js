"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bridge_controller_1 = require("../../controllers/bridge.controller");
const router = (0, express_1.Router)();
/**
 * @route   GET /api/bridge
 * @desc    Get all bridge records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', bridge_controller_1.getAllBridge);
/**
 * @route   GET /api/bridge/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', bridge_controller_1.getBridgeStructure);
/**
 * @route   GET /api/bridge/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', bridge_controller_1.searchBridge);
/**
 * @route   GET /api/bridge/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', bridge_controller_1.getBridgeById);
exports.default = router;
