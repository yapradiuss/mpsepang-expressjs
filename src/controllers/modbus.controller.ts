import { Request, Response } from 'express';
import { mysqlQuery } from '../config/mysql';

// In-memory cache for modbus sensor data
interface CacheEntry {
  data: any;
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes in milliseconds

/**
 * Get cached data or fetch from database
 */
const getCachedOrFetch = async (devId: string, sensorType: 'temperature' | 'humidity'): Promise<any> => {
  const cacheKey = `modbus_${devId}_${sensorType}`;
  const now = Date.now();
  
  // Check cache
  const cached = cache.get(cacheKey);
  if (cached && (now - cached.timestamp) < CACHE_TTL) {
    console.log(`[CACHE HIT] Modbus ${sensorType} for device ${devId}`);
    return cached.data;
  }

  // Cache miss or expired - fetch from database
  console.log(`[CACHE MISS] Fetching latest ${sensorType} data for device ${devId}`);
  
  // Map sensor type to modbus name field
  const sensorNames = sensorType === 'temperature' 
    ? ['Temp', 'Temperature', 'temp', 'temperature']
    : ['Hum', 'Humidity', 'hum', 'humidity'];
  
  // Try to get the latest reading for this sensor type
  const orderStrategies = [
    'ORDER BY modbus_id DESC',
    'ORDER BY time DESC',
    '',
  ];
  
  for (const orderBy of orderStrategies) {
    for (const sensorName of sensorNames) {
      try {
        const queryText = `
          SELECT devId, name, value, unit, time, modbus_id
          FROM modbus 
          WHERE devId = ? AND name = ?
          ${orderBy}
          LIMIT 1
        `;
        
        const result = await mysqlQuery(queryText, [devId, sensorName]);
        const rows = Array.isArray(result.rows) ? result.rows : [];
        
        if (rows.length > 0) {
          const data = rows[0];
          
          // Store in cache
          cache.set(cacheKey, {
            data,
            timestamp: now,
          });
          
          console.log(`[SUCCESS] Retrieved ${sensorType} for device ${devId}`);
          return data;
        }
      } catch (error: any) {
        // Try next strategy
        continue;
      }
    }
  }
  
  // If all strategies fail, return null
  console.warn(`[WARNING] Could not retrieve ${sensorType} for device ${devId}`);
  return null;
};

/**
 * Get temperature and humidity for a device
 * GET /api/modbus/device/:devId
 */
export const getDeviceSensors = async (req: Request, res: Response) => {
  try {
    const { devId } = req.params;

    if (!devId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID (devId) is required',
      });
    }

    // Fetch temperature and humidity in parallel
    const [temperatureData, humidityData] = await Promise.all([
      getCachedOrFetch(devId, 'temperature'),
      getCachedOrFetch(devId, 'humidity'),
    ]);

    const result: any = {
      devId,
      temperature: null,
      humidity: null,
    };

    if (temperatureData) {
      result.temperature = {
        value: parseFloat(temperatureData.value) || 0,
        unit: temperatureData.unit || '°C',
        timestamp: temperatureData.time,
      };
    }

    if (humidityData) {
      result.humidity = {
        value: parseFloat(humidityData.value) || 0,
        unit: humidityData.unit || '%',
        timestamp: humidityData.time,
      };
    }

    res.json({
      success: true,
      message: 'Sensor data retrieved successfully',
      data: result,
      cached: {
        temperature: (Date.now() - (cache.get(`modbus_${devId}_temperature`)?.timestamp || 0)) < CACHE_TTL,
        humidity: (Date.now() - (cache.get(`modbus_${devId}_humidity`)?.timestamp || 0)) < CACHE_TTL,
      },
    });
  } catch (error: any) {
    console.error('Error fetching modbus sensor data:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching sensor data',
      error: error.message,
    });
  }
};

/**
 * Get only temperature for a device
 * GET /api/modbus/device/:devId/temperature
 */
export const getDeviceTemperature = async (req: Request, res: Response) => {
  try {
    const { devId } = req.params;

    if (!devId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID (devId) is required',
      });
    }

    const data = await getCachedOrFetch(devId, 'temperature');

    if (!data) {
      return res.status(404).json({
        success: false,
        message: `Temperature data not found for device '${devId}'`,
        data: null,
      });
    }

    res.json({
      success: true,
      message: 'Temperature data retrieved successfully',
      data: {
        devId,
        value: parseFloat(data.value) || 0,
        unit: data.unit || '°C',
        timestamp: data.time,
      },
      cached: (Date.now() - (cache.get(`modbus_${devId}_temperature`)?.timestamp || 0)) < CACHE_TTL,
    });
  } catch (error: any) {
    console.error('Error fetching temperature:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching temperature',
      error: error.message,
    });
  }
};

/**
 * Get only humidity for a device
 * GET /api/modbus/device/:devId/humidity
 */
export const getDeviceHumidity = async (req: Request, res: Response) => {
  try {
    const { devId } = req.params;

    if (!devId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID (devId) is required',
      });
    }

    const data = await getCachedOrFetch(devId, 'humidity');

    if (!data) {
      return res.status(404).json({
        success: false,
        message: `Humidity data not found for device '${devId}'`,
        data: null,
      });
    }

    res.json({
      success: true,
      message: 'Humidity data retrieved successfully',
      data: {
        devId,
        value: parseFloat(data.value) || 0,
        unit: data.unit || '%',
        timestamp: data.time,
      },
      cached: (Date.now() - (cache.get(`modbus_${devId}_humidity`)?.timestamp || 0)) < CACHE_TTL,
    });
  } catch (error: any) {
    console.error('Error fetching humidity:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching humidity',
      error: error.message,
    });
  }
};

/**
 * Get sensor data for multiple devices in batch
 * POST /api/modbus/batch
 * Body: { deviceIds: string[] }
 */
export const getBatchDeviceSensors = async (req: Request, res: Response) => {
  try {
    const { deviceIds } = req.body;

    if (!deviceIds || !Array.isArray(deviceIds) || deviceIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'deviceIds array is required',
      });
    }

    // Limit batch size to prevent abuse
    const maxBatchSize = 100;
    const ids = deviceIds.slice(0, maxBatchSize);

    // Fetch all devices in parallel
    const promises = ids.map(async (devId: string) => {
      try {
        // Fetch temperature and humidity in parallel
        const [temperatureData, humidityData] = await Promise.all([
          getCachedOrFetch(devId, 'temperature'),
          getCachedOrFetch(devId, 'humidity'),
        ]);

        const result: any = {
          devId,
          temperature: null,
          humidity: null,
        };

        if (temperatureData) {
          result.temperature = {
            value: parseFloat(temperatureData.value) || 0,
            unit: temperatureData.unit || '°C',
            timestamp: temperatureData.time,
          };
        }

        if (humidityData) {
          result.humidity = {
            value: parseFloat(humidityData.value) || 0,
            unit: humidityData.unit || '%',
            timestamp: humidityData.time,
          };
        }

        return {
          devId,
          success: true,
          data: result,
        };
      } catch (error: any) {
        console.error(`Error fetching sensors for device ${devId}:`, error);
        return {
          devId,
          success: false,
          error: error.message,
          data: null,
        };
      }
    });

    const results = await Promise.all(promises);

    res.json({
      success: true,
      message: 'Batch sensor data retrieved successfully',
      data: results,
      count: results.length,
    });
  } catch (error: any) {
    console.error('Error fetching batch sensor data:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching batch sensor data',
      error: error.message,
    });
  }
};

/**
 * Clear cache for modbus data
 * POST /api/modbus/cache/clear
 */
export const clearCache = async (req: Request, res: Response) => {
  try {
    const { devId, sensorType } = req.body;
    
    if (devId && sensorType) {
      cache.delete(`modbus_${devId}_${sensorType}`);
      res.json({
        success: true,
        message: `Cache cleared for device ${devId} sensor ${sensorType}`,
      });
    } else if (devId) {
      cache.delete(`modbus_${devId}_temperature`);
      cache.delete(`modbus_${devId}_humidity`);
      res.json({
        success: true,
        message: `Cache cleared for device ${devId}`,
      });
    } else {
      cache.clear();
      res.json({
        success: true,
        message: 'All modbus cache cleared',
      });
    }
  } catch (error: any) {
    console.error('Error clearing cache:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing cache',
      error: error.message,
    });
  }
};

