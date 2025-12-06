"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const flexible_post_controller_1 = require("../../controllers/flexible_post.controller");
const router = (0, express_1.Router)();
/**
 * @route   GET /api/flexible_post
 * @desc    Get all flexible_post records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', flexible_post_controller_1.getAllFlexiblePost);
/**
 * @route   GET /api/flexible_post/structure
 * @desc    Get table structure/metadata
 * @access  Public (Read-only)
 */
router.get('/structure', flexible_post_controller_1.getFlexiblePostStructure);
/**
 * @route   GET /api/flexible_post/search
 * @desc    Search records by field and value
 * @access  Public (Read-only)
 * @query   field, value, page, limit
 */
router.get('/search', flexible_post_controller_1.searchFlexiblePost);
/**
 * @route   GET /api/flexible_post/:id
 * @desc    Get a single record by ID
 * @access  Public (Read-only)
 */
router.get('/:id', flexible_post_controller_1.getFlexiblePostById);
exports.default = router;
