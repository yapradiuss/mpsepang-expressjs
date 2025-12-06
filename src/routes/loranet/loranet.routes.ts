import { Router } from 'express';
import {
  getAllStreetlights,
  getStreetlightById,
  getStreetlightsByStatus,
  clearCache,
} from '../../controllers/streetlight.controller';

const router = Router();

/**
 * @route   GET /api/loranet/streetlight
 * @desc    Get all streetlight data
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/streetlight', getAllStreetlights);

/**
 * @route   GET /api/loranet/streetlight/status/:status
 * @desc    Get streetlights by power status (ON/OFF)
 * @access  Public (Read-only)
 * @note    Must be defined before /streetlight/:deviceId to match correctly
 */
router.get('/streetlight/status/:status', getStreetlightsByStatus);

/**
 * @route   GET /api/loranet/streetlight/:deviceId
 * @desc    Get specific streetlight by device ID
 * @access  Public (Read-only)
 */
router.get('/streetlight/:deviceId', getStreetlightById);

/**
 * @route   POST /api/loranet/streetlight/cache/clear
 * @desc    Clear cache for streetlight data
 * @access  Public (Read-only)
 * @body    { deviceId?: string }
 */
router.post('/streetlight/cache/clear', clearCache);

export default router;

