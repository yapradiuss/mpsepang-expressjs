import { Request, Response } from 'express';
import axios from 'axios';
import FormData from 'form-data';
import dotenv from 'dotenv';

dotenv.config();

// External CCTV API configuration from environment variables
const CCTV_API_URL = process.env.CCTV_API_URL || 'http://101.99.81.53/APIClient/getDeviceImg.php';
const CCTV_API_TOKEN = process.env.CCTV_API_TOKEN || '';
const CCTV_API_TOKEN_15 = process.env.CCTV_API_TOKEN_15 || '';
const CCTV_API_TIMEOUT = parseInt(process.env.CCTV_API_TIMEOUT || '60000', 10);

// Device IDs that need CCTV_API_TOKEN_15 (the 15 failed devices)
const DEVICES_NEEDING_TOKEN_15 = [
  'c8155800002f', // MPSp- Industrial Park
  'c81558000137', // MPSp-Depo BBST 1
  'c81558000086', // MPSp-Depo BBST 2
  'c8155800004c', // MPSp-Depo Putra Perdana 1
  'c81559000094', // MPSp-Depo Putra Perdana 2
  'c81558000035', // MPSp-JPS 1
  'c815580000d1', // MPSp-Kapal Korek 1
  'c81558000139', // MPSp-Kapal Korek 2
  'c81558000084', // MPSp-KG SG Melut
  'c81558000031', // MPSp-Rambutan Kg. Sg. Buah Dua
  'c815580000ac', // MPSp-Sg Pelek
  'c81558000051', // MPSp-Taman Ixora
  'c815580000d9', // MPSp-Tepi Lombong Batu Satu
  'c81558000180', // MPSp-Tmn Dahlia 1
  'c8155800016c', // MPSp-Tmn Seri Delima
];

/**
 * Get the appropriate token for a device ID
 */
const getTokenForDevice = (deviceId: string): string => {
  const normalizedDeviceId = String(deviceId).trim().toLowerCase();
  if (DEVICES_NEEDING_TOKEN_15.includes(normalizedDeviceId)) {
    return CCTV_API_TOKEN_15 || CCTV_API_TOKEN; // Fallback to default token if token_15 not set
  }
  return CCTV_API_TOKEN;
};

/**
 * Get CCTV snapshot image for a specific device
 * GET /api/cctv-snapshot/:deviceId
 * POST /api/cctv-snapshot
 */
export const getCCTVSnapshot = async (req: Request, res: Response) => {
  try {
    // Get device ID from params (GET) or body (POST)
    const deviceId = req.params.deviceId || req.body.devid;
    // Use token from body if provided, otherwise get appropriate token for device
    const token = req.body.token || getTokenForDevice(deviceId);

    // Validate required parameters
    if (!deviceId) {
      return res.status(400).json({
        success: false,
        status: '400',
        msg: 'Missing required parameter: deviceId (or devid in body) is required',
      });
    }

    if (!token) {
      return res.status(400).json({
        success: false,
        status: '400',
        msg: 'Missing required parameter: token. Provide it in request body or set CCTV_API_TOKEN in .env file',
      });
    }

    const tokenType = DEVICES_NEEDING_TOKEN_15.includes(String(deviceId).trim().toLowerCase()) ? 'TOKEN_15' : 'TOKEN';
    console.log('Calling CCTV snapshot API:', {
      apiUrl: CCTV_API_URL,
      deviceId,
      tokenType,
      token: token.substring(0, 20) + '...',
    });

    // Create FormData object (multipart/form-data)
    const formData = new FormData();
    formData.append('devid', String(deviceId).trim());
    formData.append('token', String(token).trim());

    // Get headers with boundary
    const headers = formData.getHeaders();

    // Send POST request with form-data to external CCTV API
    const response = await axios.post(CCTV_API_URL, formData, {
      headers: headers,
      responseType: 'json',
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      timeout: CCTV_API_TIMEOUT,
    });

    // The API returns JSON with picBase64 field
    const responseData = response.data;
    console.log('CCTV API Response status:', responseData.status);

    // Check if response has picBase64 (successful response)
    if (responseData.picBase64) {
      // Convert picBase64 to data URI format if needed
      const base64Image = responseData.picBase64.startsWith('data:')
        ? responseData.picBase64
        : `data:image/jpeg;base64,${responseData.picBase64}`;

      // Return formatted response
      return res.json({
        success: true,
        status: responseData.status || '200',
        image: base64Image,
        picBase64: base64Image, // Keep original field name too
        deviceid: responseData.deviceid || deviceId,
        devicename: responseData.devicename || deviceId,
      });
    } else {
      // Error response or unexpected format
      console.log('CCTV API Response (no picBase64):', responseData);
      return res.json({
        success: false,
        ...responseData,
      });
    }
  } catch (error: any) {
    console.error('Error calling CCTV snapshot API:', error.message);

    // Handle different error types
    if (error.response) {
      // The request was made and the server responded
      const responseData = error.response.data;

      // If response is already JSON
      if (typeof responseData === 'object' && responseData !== null && !Buffer.isBuffer(responseData)) {
        console.log('CCTV API Error Response:', responseData);
        return res.status(error.response.status || 200).json({
          success: false,
          ...responseData,
        });
      }

      // Try to parse as JSON if it's a string or buffer
      if (typeof responseData === 'string' || Buffer.isBuffer(responseData)) {
        try {
          const dataStr = Buffer.isBuffer(responseData)
            ? responseData.toString('utf-8')
            : responseData;
          const errorData = JSON.parse(dataStr);
          console.log('CCTV API Error Response:', errorData);
          return res.status(error.response.status || 200).json({
            success: false,
            ...errorData,
          });
        } catch (parseErr) {
          // If parsing fails, continue to default error handling
        }
      }

      // Default error response
      return res.status(error.response.status || 500).json({
        success: false,
        status: String(error.response.status || 500),
        msg: 'Error from external CCTV API',
      });
    } else if (error.request) {
      // The request was made but no response was received
      return res.status(500).json({
        success: false,
        status: '500',
        msg: 'No response received from external CCTV API',
      });
    } else {
      // Something happened in setting up the request
      return res.status(500).json({
        success: false,
        status: '500',
        msg: `Error: ${error.message}`,
      });
    }
  }
};

/**
 * Get batch CCTV snapshots for multiple devices
 * POST /api/cctv-snapshot/batch
 */
export const getBatchCCTVSnapshots = async (req: Request, res: Response) => {
  try {
    const { deviceIds } = req.body;

    if (!Array.isArray(deviceIds) || deviceIds.length === 0) {
      return res.status(400).json({
        success: false,
        msg: 'An array of deviceIds is required in the request body',
      });
    }

    // Validate that at least one token is set
    if (!CCTV_API_TOKEN && !CCTV_API_TOKEN_15) {
      return res.status(400).json({
        success: false,
        msg: 'Missing required parameter: token. Set CCTV_API_TOKEN or CCTV_API_TOKEN_15 in .env file',
      });
    }

    console.log(`Fetching batch CCTV snapshots for ${deviceIds.length} devices`);

    // Fetch snapshots for all devices in parallel
    // Each device will use its appropriate token
    const results = await Promise.allSettled(
      deviceIds.map(async (deviceId: string) => {
        try {
          // Get appropriate token for this device
          const token = getTokenForDevice(deviceId);
          const tokenType = DEVICES_NEEDING_TOKEN_15.includes(String(deviceId).trim().toLowerCase()) ? 'TOKEN_15' : 'TOKEN';
          
          if (!token) {
            console.log(`[${deviceId}] No token available`);
            return {
              deviceId,
              success: false,
              error: 'No token available for this device',
            };
          }

          console.log(`[${deviceId}] Using ${tokenType} for snapshot request`);

          // Create FormData for each device
          const formData = new FormData();
          formData.append('devid', String(deviceId).trim());
          formData.append('token', String(token).trim());

          const headers = formData.getHeaders();

          const response = await axios.post(CCTV_API_URL, formData, {
            headers: headers,
            responseType: 'json',
            maxContentLength: Infinity,
            maxBodyLength: Infinity,
            timeout: CCTV_API_TIMEOUT,
          });

          const responseData = response.data;

          if (responseData.picBase64) {
            const base64Image = responseData.picBase64.startsWith('data:')
              ? responseData.picBase64
              : `data:image/jpeg;base64,${responseData.picBase64}`;

            return {
              deviceId,
              success: true,
              image: base64Image,
              picBase64: base64Image,
              deviceid: responseData.deviceid || deviceId,
              devicename: responseData.devicename || deviceId,
            };
          } else {
            return {
              deviceId,
              success: false,
              error: responseData.msg || 'No image data received',
            };
          }
        } catch (error: any) {
          console.error(`Error fetching snapshot for device ${deviceId}:`, error.message);
          return {
            deviceId,
            success: false,
            error: error.message || 'Failed to fetch snapshot',
          };
        }
      })
    );

    // Process results
    const processedResults = results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          deviceId: deviceIds[index],
          success: false,
          error: result.reason?.message || 'Unknown error',
        };
      }
    });

    res.json({
      success: true,
      message: 'Batch CCTV snapshots retrieved',
      data: processedResults,
    });
  } catch (error: any) {
    console.error('Error fetching batch CCTV snapshots:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching batch CCTV snapshots',
      error: error.message,
    });
  }
};

