import { Router } from 'express';
import {
  getAllCamonoff,
  getDeviceStatus,
  getDeviceFull,
  getBatchDeviceStatus,
  clearCache,
} from '../../controllers/camonoff.controller';

const router = Router();

/**
 * @route   GET /api/camonoff
 * @desc    Get all camonoff records (with pagination)
 * @access  Public (Read-only)
 * @query   page, limit, sortBy, sortOrder
 */
router.get('/', getAllCamonoff);

/**
 * @route   GET /api/camonoff/device/:hid/full
 * @desc    Get all device data by device ID (hid) - returns all columns
 * @access  Public (Read-only)
 * @note    Must be defined before /device/:hid to match correctly
 */
router.get('/device/:hid/full', getDeviceFull);

/**
 * @route   GET /api/camonoff/device/:hid
 * @desc    Get device status by device ID (hid) - returns latest data with caching
 * @access  Public (Read-only)
 */
router.get('/device/:hid', getDeviceStatus);

/**
 * @route   POST /api/camonoff/batch
 * @desc    Get status for multiple devices in batch
 * @access  Public (Read-only)
 * @body    { deviceIds: string[] }
 */
router.post('/batch', getBatchDeviceStatus);

/**
 * @route   POST /api/camonoff/cache/clear
 * @desc    Clear cache for a specific device or all devices
 * @access  Public (Read-only)
 * @body    { hid?: string } - Optional device ID, if not provided clears all cache
 */
router.post('/cache/clear', clearCache);

export default router;

