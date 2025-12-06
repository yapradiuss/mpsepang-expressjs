import { Router } from 'express';
import {
  getDeviceSensors,
  getDeviceTemperature,
  getDeviceHumidity,
  getBatchDeviceSensors,
  clearCache,
} from '../../controllers/modbus.controller';

const router = Router();

/**
 * @route   GET /api/modbus/device/:devId
 * @desc    Get temperature and humidity for a device
 * @access  Public (Read-only)
 */
router.get('/device/:devId', getDeviceSensors);

/**
 * @route   GET /api/modbus/device/:devId/temperature
 * @desc    Get only temperature for a device
 * @access  Public (Read-only)
 */
router.get('/device/:devId/temperature', getDeviceTemperature);

/**
 * @route   GET /api/modbus/device/:devId/humidity
 * @desc    Get only humidity for a device
 * @access  Public (Read-only)
 */
router.get('/device/:devId/humidity', getDeviceHumidity);

/**
 * @route   POST /api/modbus/batch
 * @desc    Get sensor data for multiple devices in batch
 * @access  Public (Read-only)
 * @body    { deviceIds: string[] }
 */
router.post('/batch', getBatchDeviceSensors);

/**
 * @route   POST /api/modbus/cache/clear
 * @desc    Clear cache for modbus data
 * @access  Public (Read-only)
 * @body    { devId?: string, sensorType?: 'temperature' | 'humidity' }
 */
router.post('/cache/clear', clearCache);

export default router;

