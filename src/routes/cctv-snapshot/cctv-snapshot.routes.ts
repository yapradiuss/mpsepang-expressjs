import { Router } from 'express';
import { getCCTVSnapshot, getBatchCCTVSnapshots } from '../../controllers/cctv-snapshot.controller';

const router = Router();

/**
 * @route   GET /api/cctv-snapshot/:deviceId
 * @desc    Get CCTV snapshot for a specific device
 * @access  Public
 */
router.get('/:deviceId', getCCTVSnapshot);

/**
 * @route   POST /api/cctv-snapshot
 * @desc    Get CCTV snapshot (device ID in body)
 * @access  Public
 */
router.post('/', getCCTVSnapshot);

/**
 * @route   POST /api/cctv-snapshot/batch
 * @desc    Get batch CCTV snapshots for multiple devices
 * @access  Public
 */
router.post('/batch', getBatchCCTVSnapshots);

export default router;

