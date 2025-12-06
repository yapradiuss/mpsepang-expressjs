import { Request, Response } from 'express';
import dotenv from 'dotenv';

dotenv.config();

// In-memory cache for streetlight data
interface CacheEntry {
  data: any;
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes in milliseconds

// Loranet API URL from environment variable
const LORANET_API_URL = process.env.LORANET_API_URL || 'http://139.59.113.237:3000/api/loranet/streetlight';
const LORANET_API_TIMEOUT = parseInt(process.env.LORANET_API_TIMEOUT || '15000', 10);

/**
 * Get cached data or fetch from external API
 */
const getCachedOrFetch = async (cacheKey: string, fetchFn: () => Promise<any>): Promise<any> => {
  const now = Date.now();
  
  // Check cache
  const cached = cache.get(cacheKey);
  if (cached && (now - cached.timestamp) < CACHE_TTL) {
    console.log(`[CACHE HIT] Streetlight ${cacheKey}`);
    return cached.data;
  }

  // Cache miss or expired - fetch from external API
  console.log(`[CACHE MISS] Fetching streetlight data from Loranet API for ${cacheKey}`);
  const data = await fetchFn();
  
  // Store in cache
  cache.set(cacheKey, {
    data,
    timestamp: now,
  });
  
  return data;
};

/**
 * Call external Loranet API
 */
const callLoranetAPI = async (endpoint: string, options: RequestInit = {}): Promise<any> => {
  const url = endpoint.startsWith('http') ? endpoint : `${LORANET_API_URL}${endpoint}`;
  
  console.log(`[LORANET API] Calling: ${url}`);
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), LORANET_API_TIMEOUT);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`Loranet API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error(`Loranet API timeout after ${LORANET_API_TIMEOUT}ms`);
    }
    throw error;
  }
};

/**
 * Get all streetlight data
 * GET /api/loranet/streetlight
 * Fetches ALL available data from Loranet API (no pagination limits)
 */
export const getAllStreetlights = async (req: Request, res: Response) => {
  try {
    const { page, limit } = req.query;
    
    // Use cache key that fetches all data
    const cacheKey = 'all_streetlights_complete';
    
    const result = await getCachedOrFetch(cacheKey, async () => {
      // Call external Loranet API without pagination to get ALL data
      // Try with a very high limit first, or no limit parameter
      let apiUrl = LORANET_API_URL;
      
      // If the API supports it, request all data with a high limit
      // Otherwise, call without pagination parameters
      const apiResponse = await callLoranetAPI(apiUrl);
      
      // Extract data from response (handle different response formats)
      let allData: any[] = [];
      let totalRecords = 0;
      
      if (apiResponse.data && Array.isArray(apiResponse.data)) {
        allData = apiResponse.data;
        totalRecords = apiResponse.total_records || allData.length;
      } else if (apiResponse.streetlight && Array.isArray(apiResponse.streetlight)) {
        allData = apiResponse.streetlight;
        totalRecords = apiResponse.total_records || allData.length;
      } else if (Array.isArray(apiResponse)) {
        allData = apiResponse;
        totalRecords = allData.length;
      } else {
        // If response has pagination, try to fetch all pages
        if (apiResponse.total_records && apiResponse.data) {
          allData = apiResponse.data;
          totalRecords = apiResponse.total_records;
          
          // If there are more records, fetch additional pages
          const currentPage = apiResponse.page || 1;
          const perPage = apiResponse.limit || apiResponse.data.length || 100;
          const totalPages = Math.ceil(totalRecords / perPage);
          
          if (totalPages > 1 && allData.length < totalRecords) {
            console.log(`[LORANET API] Fetching additional pages: ${totalPages} total pages`);
            
            // Fetch remaining pages in parallel
            const pagePromises = [];
            for (let p = 2; p <= totalPages; p++) {
              pagePromises.push(
                callLoranetAPI(`${apiUrl}?page=${p}&limit=${perPage}`).catch(err => {
                  console.warn(`[LORANET API] Failed to fetch page ${p}:`, err.message);
                  return { data: [] };
                })
              );
            }
            
            const pageResults = await Promise.all(pagePromises);
            pageResults.forEach((pageResult: any) => {
              if (pageResult.data && Array.isArray(pageResult.data)) {
                allData = allData.concat(pageResult.data);
              }
            });
          }
        }
      }
      
      console.log(`[LORANET API] Retrieved ${allData.length} total streetlight records`);
      
      return {
        data: allData,
        total: allData.length,
      };
    });

    // Apply client-side pagination if requested
    let responseData = result.data;
    let responseTotal = result.total;
    
    if (page && limit) {
      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);
      const offset = (pageNum - 1) * limitNum;
      
      responseData = result.data.slice(offset, offset + limitNum);
      
      res.json({
        success: true,
        message: 'Streetlight data retrieved successfully',
        total_records: responseTotal,
        data: responseData,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: responseTotal,
          totalPages: Math.ceil(responseTotal / limitNum),
        },
      });
    } else {
      // Return all data if no pagination requested
      res.json({
        success: true,
        message: 'Streetlight data retrieved successfully',
        total_records: responseTotal,
        data: responseData,
      });
    }
  } catch (error: any) {
    console.error('Error getting streetlight data:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message || 'Failed to retrieve streetlight data from Loranet API',
    });
  }
};

/**
 * Get specific streetlight by device ID
 * GET /api/loranet/streetlight/:deviceId
 */
export const getStreetlightById = async (req: Request, res: Response) => {
  try {
    const { deviceId } = req.params;
    
    const cacheKey = `streetlight_${deviceId}`;
    
    const result = await getCachedOrFetch(cacheKey, async () => {
      // Call external Loranet API for specific device
      const apiUrl = `${LORANET_API_URL}/${deviceId}`;
      const apiResponse = await callLoranetAPI(apiUrl);
      
      // Return the API response data
      return apiResponse.data || apiResponse;
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Streetlight not found',
      });
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Error getting streetlight:', error);
    
    // Check if it's a 404 from the API
    if (error.message?.includes('404') || error.message?.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: 'Streetlight not found',
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message || 'Failed to retrieve streetlight from Loranet API',
    });
  }
};

/**
 * Get streetlights by power status (ON/OFF)
 * GET /api/loranet/streetlight/status/:status
 * Fetches ALL streetlights with the specified status
 */
export const getStreetlightsByStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.params;
    const statusUpper = status.toUpperCase();
    
    if (statusUpper !== 'ON' && statusUpper !== 'OFF') {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Must be ON or OFF',
      });
    }

    const cacheKey = `streetlights_status_${statusUpper}`;
    
    const result = await getCachedOrFetch(cacheKey, async () => {
      // Call external Loranet API with status filter
      const apiUrl = `${LORANET_API_URL}/status/${statusUpper}`;
      const apiResponse = await callLoranetAPI(apiUrl);
      
      // Extract all data from response
      let allData: any[] = [];
      
      if (apiResponse.data && Array.isArray(apiResponse.data)) {
        allData = apiResponse.data;
      } else if (Array.isArray(apiResponse)) {
        allData = apiResponse;
      } else if (apiResponse.total_records && apiResponse.data) {
        allData = apiResponse.data;
        
        // If paginated, fetch all pages
        const totalRecords = apiResponse.total_records;
        const perPage = apiResponse.data.length || 100;
        const totalPages = Math.ceil(totalRecords / perPage);
        
        if (totalPages > 1 && allData.length < totalRecords) {
          console.log(`[LORANET API] Fetching additional status pages: ${totalPages} total pages`);
          
          const pagePromises = [];
          for (let p = 2; p <= totalPages; p++) {
            pagePromises.push(
              callLoranetAPI(`${apiUrl}?page=${p}&limit=${perPage}`).catch(err => {
                console.warn(`[LORANET API] Failed to fetch status page ${p}:`, err.message);
                return { data: [] };
              })
            );
          }
          
          const pageResults = await Promise.all(pagePromises);
          pageResults.forEach((pageResult: any) => {
            if (pageResult.data && Array.isArray(pageResult.data)) {
              allData = allData.concat(pageResult.data);
            }
          });
        }
      }
      
      console.log(`[LORANET API] Retrieved ${allData.length} streetlights with status ${statusUpper}`);
      
      return allData;
    });

    res.json({
      success: true,
      total_records: result.length,
      data: result,
    });
  } catch (error: any) {
    console.error('Error filtering streetlights by status:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message || 'Failed to retrieve streetlights from Loranet API',
    });
  }
};

/**
 * Clear cache for streetlight data
 * POST /api/loranet/streetlight/cache/clear
 */
export const clearCache = async (req: Request, res: Response) => {
  try {
    const { deviceId } = req.body;
    
    if (deviceId) {
      cache.delete(`streetlight_${deviceId}`);
      res.json({
        success: true,
        message: `Cache cleared for device ${deviceId}`,
      });
    } else {
      cache.clear();
      res.json({
        success: true,
        message: 'All streetlight cache cleared',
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

