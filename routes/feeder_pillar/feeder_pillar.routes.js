"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const feeder_pillar_controller_1 = require("../../controllers/feeder_pillar.controller");
const router = (0, express_1.Router)();
/**
 * @route   GET /api/feeder_pillar
 * @desc    Get all feeder_pillar records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', feeder_pillar_controller_1.getAllFeederPillar);
/**
 * @route   GET /api/feeder_pillar/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', feeder_pillar_controller_1.getFeederPillarStructure);
/**
 * @route   GET /api/feeder_pillar/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', feeder_pillar_controller_1.searchFeederPillar);
/**
 * @route   GET /api/feeder_pillar/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', feeder_pillar_controller_1.getFeederPillarById);
exports.default = router;
