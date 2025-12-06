import { Request, Response } from 'express';
import { mysqlQuery } from '../config/mysql';

// In-memory cache for device status
interface CacheEntry {
  data: any;
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes in milliseconds

/**
 * Get cached data or fetch from database
 */
const getCachedOrFetch = async (hid: string): Promise<any> => {
  const cacheKey = `device_${hid}`;
  const now = Date.now();
  
  // Check cache
  const cached = cache.get(cacheKey);
  if (cached && (now - cached.timestamp) < CACHE_TTL) {
    console.log(`[CACHE HIT] Device ${hid}`);
    return cached.data;
  }

  // Cache miss or expired - fetch from database
  console.log(`[CACHE MISS] Fetching latest data for device ${hid}`);
  
  // Get the latest record for this device
  // Try multiple ordering strategies to get the most recent record
  const orderStrategies = [
    'ORDER BY id DESC',           // Auto-increment ID
    'ORDER BY timestamp DESC',    // Timestamp column
    'ORDER BY created_at DESC',    // Created timestamp
    'ORDER BY updated_at DESC',    // Updated timestamp
    'ORDER BY date DESC',          // Date column
    '',                            // No ordering (fallback)
  ];
  
  for (const orderBy of orderStrategies) {
    try {
      const queryText = `
        SELECT hid, status 
        FROM camonoff 
        WHERE hid = ? 
        ${orderBy}
        LIMIT 1
      `;
      
      const result = await mysqlQuery(queryText, [hid]);
      const rows = Array.isArray(result.rows) ? result.rows : [];
      
      if (rows.length > 0) {
        const data = rows[0];
        
        // Store in cache
        cache.set(cacheKey, {
          data,
          timestamp: now,
        });
        
        console.log(`[SUCCESS] Retrieved latest data for device ${hid} using: ${orderBy || 'no ordering'}`);
        return data;
      }
    } catch (error: any) {
      // Try next strategy
      continue;
    }
  }
  
  // If all strategies fail, return null
  console.warn(`[WARNING] Could not retrieve data for device ${hid}`);
  return null;
};

/**
 * Get device status by device ID (hid) - returns latest data with caching
 * GET /api/camonoff/device/:hid
 */
export const getDeviceStatus = async (req: Request, res: Response) => {
  try {
    const { hid } = req.params;

    if (!hid) {
      return res.status(400).json({
        success: false,
        message: 'Device ID (hid) is required',
      });
    }

    const data = await getCachedOrFetch(hid);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: `Device with ID '${hid}' not found`,
        data: null,
      });
    }

    res.json({
      success: true,
      message: 'Device status retrieved successfully',
      data,
      cached: (Date.now() - (cache.get(`device_${hid}`)?.timestamp || 0)) < CACHE_TTL,
    });
  } catch (error: any) {
    console.error('Error fetching device status:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching device status',
      error: error.message,
    });
  }
};

/**
 * Get status for multiple devices in batch
 * POST /api/camonoff/batch
 * Body: { deviceIds: string[] }
 */
export const getBatchDeviceStatus = async (req: Request, res: Response) => {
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
    const promises = ids.map(async (hid: string) => {
      try {
        const data = await getCachedOrFetch(hid);
        return {
          hid,
          success: true,
          data: data || null,
        };
      } catch (error: any) {
        console.error(`Error fetching device ${hid}:`, error);
        return {
          hid,
          success: false,
          error: error.message,
          data: null,
        };
      }
    });

    const results = await Promise.all(promises);

    res.json({
      success: true,
      message: 'Batch device status retrieved successfully',
      data: results,
      count: results.length,
    });
  } catch (error: any) {
    console.error('Error fetching batch device status:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching batch device status',
      error: error.message,
    });
  }
};

/**
 * Clear cache for a specific device or all devices
 * POST /api/camonoff/cache/clear
 */
export const clearCache = async (req: Request, res: Response) => {
  try {
    const { hid } = req.body;
    
    if (hid) {
      cache.delete(`device_${hid}`);
      res.json({
        success: true,
        message: `Cache cleared for device ${hid}`,
      });
    } else {
      cache.clear();
      res.json({
        success: true,
        message: 'All cache cleared',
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

/**
 * Get all devices from camonoff table
 * GET /api/camonoff
 */
export const getAllCamonoff = async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '100', sortBy, sortOrder = 'ASC' } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    // Build ORDER BY clause
    let orderBy = '';
    if (sortBy) {
      const validSortOrder = sortOrder === 'DESC' ? 'DESC' : 'ASC';
      orderBy = `ORDER BY ${sortBy} ${validSortOrder}`;
    }

    // Get total count
    const countResult = await mysqlQuery('SELECT COUNT(*) as total FROM camonoff');
    const countRows = Array.isArray(countResult.rows) ? countResult.rows : [];
    const total = countRows.length > 0 ? parseInt((countRows[0] as any).total as string, 10) : 0;

    // Get paginated data
    const dataQuery = `
      SELECT hid, status 
      FROM camonoff 
      ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const result = await mysqlQuery(dataQuery, [limitNum, offset]);
    const rows = Array.isArray(result.rows) ? result.rows : [];

    res.json({
      success: true,
      data: rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('Error fetching camonoff data:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching camonoff data',
      error: error.message,
    });
  }
};

/**
 * Get all columns from camonoff table for a specific device
 * GET /api/camonoff/device/:hid/full
 */
export const getDeviceFull = async (req: Request, res: Response) => {
  try {
    const { hid } = req.params;

    if (!hid) {
      return res.status(400).json({
        success: false,
        message: 'Device ID (hid) is required',
      });
    }

    // Query to get all columns from camonoff table
    const queryText = 'SELECT * FROM camonoff WHERE hid = ?';
    const result = await mysqlQuery(queryText, [hid]);

    // Process results
    const rows = Array.isArray(result.rows) ? result.rows : [];

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Device with ID '${hid}' not found`,
        data: null,
      });
    }

    res.json({
      success: true,
      message: 'Device data retrieved successfully',
      data: rows[0], // Return first matching record
    });
  } catch (error: any) {
    console.error('Error fetching device data:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching device data',
      error: error.message,
    });
  }
};

