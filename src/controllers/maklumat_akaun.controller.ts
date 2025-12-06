import { Request, Response } from 'express';
import { query } from '../config/database';

/**
 * Helper function to find the correct table name
 * Tries different variations: with/without schema, case variations
 */
const findTableName = async (baseTableName: string): Promise<string> => {
  const variations = [
    `layers.${baseTableName}`,
    `layers."${baseTableName}"`,
    `sigis.${baseTableName}`,
    `sigis."${baseTableName}"`,
    baseTableName,
    baseTableName.toLowerCase(),
    `"${baseTableName}"`,
  ];

  for (const tableName of variations) {
    try {
      await query(`SELECT 1 FROM ${tableName} LIMIT 1`);
      return tableName;
    } catch (err) {
      continue;
    }
  }
  
  throw new Error(`Table "${baseTableName}" not found. Use /api/db/tables to list available tables.`);
};

/**
 * Get all records from maklumat_akaun table
 * GET /api/maklumat_akaun
 */
export const getAllMaklumatAkaun = async (req: Request, res: Response) => {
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

    // Find the correct table name (handles schema, case variations)
    const tableName = await findTableName('maklumat_akaun');
    
    // Get total count
    const countResult = await query(`SELECT COUNT(*) as total FROM ${tableName}`);
    const total = parseInt(countResult.rows[0].total, 10);

    // Check if table has geometry column
    let hasGeometry = false;
    try {
      const geomCheck = await query(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = $1 AND data_type = 'USER-DEFINED'
        AND udt_name = 'geometry'
        LIMIT 1
      `, [tableName.replace(/^.*\./, '').replace(/"/g, '')]);
      hasGeometry = geomCheck.rows.length > 0;
    } catch (err) {
      // If we can't check, assume no geometry
      hasGeometry = false;
    }

    // Build query - include geometry transformation if geometry column exists
    let dataQuery: string;
    if (hasGeometry) {
      dataQuery = `
        SELECT 
          *,
          ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
          ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
          ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
        FROM ${tableName} 
        ${orderBy}
        LIMIT $1 OFFSET $2
      `;
    } else {
      dataQuery = `
        SELECT *
        FROM ${tableName} 
        ${orderBy}
        LIMIT $1 OFFSET $2
      `;
    }
    
    const result = await query(dataQuery, [limitNum, offset]);
    
    // Process results to format geom properly if geometry exists
    const processedRows = result.rows.map((row: any) => {
      if (hasGeometry) {
        const { geom, geom_geojson, ...rest } = row;
        return {
          ...rest,
          geom: geom_geojson || geom, // Use GeoJSON if available, fallback to original
          latitude: row.latitude,
          longitude: row.longitude,
        };
      }
      return row;
    });

    // Return data in the format matching sample-json structure
    res.json({
      maklumat_akaun: processedRows,
    });
  } catch (error: any) {
    console.error('Error fetching maklumat_akaun:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching maklumat_akaun records',
      error: error.message,
    });
  }
};

/**
 * Get a single record by ID from maklumat_akaun table
 * GET /api/maklumat_akaun/:id
 */
export const getMaklumatAkaunById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Find the correct table name
    const tableName = await findTableName('maklumat_akaun');
    
    // Try common ID column names
    const idColumns = ['id', 'maklumat_akaun_id', 'akaun_id', 'gid', 'no_akaun', 'akaun_no'];
    let result;
    let found = false;

    // Check if table has geometry column
    let hasGeometry = false;
    try {
      const geomCheck = await query(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = $1 AND data_type = 'USER-DEFINED'
        AND udt_name = 'geometry'
        LIMIT 1
      `, [tableName.replace(/^.*\./, '').replace(/"/g, '')]);
      hasGeometry = geomCheck.rows.length > 0;
    } catch (err) {
      hasGeometry = false;
    }
    
    for (const column of idColumns) {
      try {
        let queryText: string;
        if (hasGeometry) {
          queryText = `
            SELECT 
              *,
              ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
              ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
              ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
            FROM ${tableName} 
            WHERE ${column} = $1 
            LIMIT 1
          `;
        } else {
          queryText = `
            SELECT *
            FROM ${tableName} 
            WHERE ${column} = $1 
            LIMIT 1
          `;
        }
        result = await query(queryText, [id]);
        if (result.rows.length > 0) {
          found = true;
          break;
        }
      } catch (err) {
        // Column doesn't exist, try next
        continue;
      }
    }

    if (!found) {
      // If no common ID column works, try to get table structure and use the first column
      const tableInfo = await query(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = $1 OR LOWER(table_name) = LOWER($1)
        ORDER BY ordinal_position 
        LIMIT 1
      `, [tableName.replace(/^.*\./, '').replace(/"/g, '')]);
      
      if (tableInfo.rows.length > 0) {
        const firstColumn = tableInfo.rows[0].column_name;
        let queryText: string;
        if (hasGeometry) {
          queryText = `
            SELECT 
              *,
              ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
              ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
              ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
            FROM ${tableName} 
            WHERE ${firstColumn} = $1 
            LIMIT 1
          `;
        } else {
          queryText = `
            SELECT *
            FROM ${tableName} 
            WHERE ${firstColumn} = $1 
            LIMIT 1
          `;
        }
        result = await query(queryText, [id]);
        found = result.rows.length > 0;
      }
    }

    if (!found || !result || result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
      });
    }

    // Process result to format geom properly if geometry exists
    const row = result.rows[0];
    let processedRow;
    if (hasGeometry) {
      const { geom, geom_geojson, ...rest } = row;
      processedRow = {
        ...rest,
        geom: geom_geojson || geom,
        latitude: row.latitude,
        longitude: row.longitude,
      };
    } else {
      processedRow = row;
    }

    res.json({
      success: true,
      data: processedRow,
    });
  } catch (error: any) {
    console.error('Error fetching maklumat_akaun by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching maklumat_akaun record',
      error: error.message,
    });
  }
};

/**
 * Get table structure/metadata
 * GET /api/maklumat_akaun/structure
 */
export const getMaklumatAkaunStructure = async (req: Request, res: Response) => {
  try {
    // Find the correct table name first
    const tableName = await findTableName('maklumat_akaun');
    const tableNameOnly = tableName.replace(/^.*\./, '').replace(/"/g, ''); // Extract just table name
    
    const result = await query(`
      SELECT 
        column_name,
        data_type,
        character_maximum_length,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE LOWER(table_name) = LOWER($1)
      ORDER BY ordinal_position
    `, [tableNameOnly]);

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error: any) {
    console.error('Error fetching table structure:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching table structure',
      error: error.message,
    });
  }
};

/**
 * Search/filter records from maklumat_akaun table
 * GET /api/maklumat_akaun/search
 */
export const searchMaklumatAkaun = async (req: Request, res: Response) => {
  try {
    const { field, value, page = '1', limit = '100' } = req.query;

    if (!field || !value) {
      return res.status(400).json({
        success: false,
        message: 'field and value query parameters are required',
      });
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    // Find the correct table name
    const tableName = await findTableName('maklumat_akaun');

    // Check if table has geometry column
    let hasGeometry = false;
    try {
      const geomCheck = await query(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = $1 AND data_type = 'USER-DEFINED'
        AND udt_name = 'geometry'
        LIMIT 1
      `, [tableName.replace(/^.*\./, '').replace(/"/g, '')]);
      hasGeometry = geomCheck.rows.length > 0;
    } catch (err) {
      hasGeometry = false;
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM ${tableName} WHERE ${field}::text ILIKE $1`;
    const countResult = await query(countQuery, [`%${value}%`]);
    const total = parseInt(countResult.rows[0].total, 10);

    // Get filtered data with geom converted to lat/lon if geometry exists
    let dataQuery: string;
    if (hasGeometry) {
      dataQuery = `
        SELECT 
          *,
          ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
          ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
          ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
        FROM ${tableName} 
        WHERE ${field}::text ILIKE $1
        LIMIT $2 OFFSET $3
      `;
    } else {
      dataQuery = `
        SELECT *
        FROM ${tableName} 
        WHERE ${field}::text ILIKE $1
        LIMIT $2 OFFSET $3
      `;
    }
    
    const result = await query(dataQuery, [`%${value}%`, limitNum, offset]);
    
    // Process results to format geom properly if geometry exists
    const processedRows = result.rows.map((row: any) => {
      if (hasGeometry) {
        const { geom, geom_geojson, ...rest } = row;
        return {
          ...rest,
          geom: geom_geojson || geom,
          latitude: row.latitude,
          longitude: row.longitude,
        };
      }
      return row;
    });

    res.json({
      success: true,
      data: processedRows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('Error searching maklumat_akaun:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching maklumat_akaun records',
      error: error.message,
    });
  }
};

// Cache for tax analytics data
interface CacheEntry {
  data: any;
  timestamp: number;
}

let taxAnalyticsCache: CacheEntry | null = null;
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes in milliseconds

/**
 * Get tax analytics aggregation from maklumat_akaun table
 * GET /api/maklumat_akaun/analytics
 * Returns aggregated tax data for the tax analytics widget
 * Cached for 15 minutes to reduce database load
 */
export const getTaxAnalytics = async (req: Request, res: Response) => {
  try {
    // Check cache first
    const now = Date.now();
    if (taxAnalyticsCache && (now - taxAnalyticsCache.timestamp) < CACHE_TTL) {
      console.log(`[Tax Analytics] Returning cached data (age: ${Math.round((now - taxAnalyticsCache.timestamp) / 1000)}s)`);
      return res.json({
        success: true,
        data: taxAnalyticsCache.data,
        cached: true,
        cacheAge: Math.round((now - taxAnalyticsCache.timestamp) / 1000),
      });
    }
    
    console.log(`[Tax Analytics] Cache expired or missing, fetching fresh data...`);
    // Find the correct table name
    const tableName = await findTableName('maklumat_akaun');
    console.log(`[Tax Analytics] Using table: ${tableName}`);

    // First, verify the table structure by checking if key columns exist
    try {
      const tableNameOnly = tableName.replace(/^.*\./, '').replace(/"/g, '');
      const schemaName = tableName.includes('.') ? tableName.split('.')[0].replace(/"/g, '') : 'public';
      
      const columnCheck = await query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE LOWER(table_schema) = LOWER($1)
        AND LOWER(table_name) = LOWER($2)
        AND column_name IN ('hasil_semasa', 'tunggakan_semasa', 'denda_semasa', 'tunggakan_denda', 'waran_semasa', 'tunggakan_waran', 'caj_lain', 'jumlah_perlu_bayar')
      `, [schemaName, tableNameOnly]);
      
      console.log(`[Tax Analytics] Found ${columnCheck.rows.length} relevant columns`);
      if (columnCheck.rows.length === 0) {
        console.warn(`[Tax Analytics] Warning: No expected columns found. Trying to get all columns...`);
        const allColumns = await query(`
          SELECT column_name 
          FROM information_schema.columns 
          WHERE LOWER(table_schema) = LOWER($1)
          AND LOWER(table_name) = LOWER($2)
          ORDER BY ordinal_position
        `, [schemaName, tableNameOnly]);
        console.log(`[Tax Analytics] Available columns:`, allColumns.rows.map((r: any) => r.column_name));
      }
    } catch (colCheckError: any) {
      console.warn(`[Tax Analytics] Could not check columns:`, colCheckError.message);
      // Continue anyway - the query might still work
    }

    // Aggregate tax data by category
    // Handle NULL values and use COALESCE for safety
    // Cast to numeric to ensure proper type handling
    const analyticsQuery = `
      SELECT 
        COUNT(CASE WHEN COALESCE(hasil_semasa, 0) > 0 THEN 1 END)::integer as current_income_count,
        COALESCE(SUM(COALESCE(hasil_semasa, 0)), 0)::numeric(15,2) as current_income_amount,
        
        COUNT(CASE WHEN COALESCE(tunggakan_semasa, 0) > 0 THEN 1 END)::integer as current_arrears_count,
        COALESCE(SUM(COALESCE(tunggakan_semasa, 0)), 0)::numeric(15,2) as current_arrears_amount,
        
        COUNT(CASE WHEN COALESCE(denda_semasa, 0) > 0 THEN 1 END)::integer as current_penalty_count,
        COALESCE(SUM(COALESCE(denda_semasa, 0)), 0)::numeric(15,2) as current_penalty_amount,
        
        COUNT(CASE WHEN COALESCE(tunggakan_denda, 0) > 0 THEN 1 END)::integer as penalty_arrears_count,
        COALESCE(SUM(COALESCE(tunggakan_denda, 0)), 0)::numeric(15,2) as penalty_arrears_amount,
        
        COUNT(CASE WHEN COALESCE(waran_semasa, 0) > 0 THEN 1 END)::integer as current_warrant_count,
        COALESCE(SUM(COALESCE(waran_semasa, 0)), 0)::numeric(15,2) as current_warrant_amount,
        
        COUNT(CASE WHEN COALESCE(tunggakan_waran, 0) > 0 THEN 1 END)::integer as warrant_arrears_count,
        COALESCE(SUM(COALESCE(tunggakan_waran, 0)), 0)::numeric(15,2) as warrant_arrears_amount,
        
        COUNT(CASE WHEN COALESCE(caj_lain, 0) > 0 THEN 1 END)::integer as other_charges_count,
        COALESCE(SUM(COALESCE(caj_lain, 0)), 0)::numeric(15,2) as other_charges_amount,
        
        COUNT(*)::integer as total_items,
        COALESCE(SUM(COALESCE(jumlah_perlu_bayar, 0)), 0)::numeric(15,2) as total_amount_due
      FROM ${tableName}
    `;
    
    // First, test if we can query the table at all
    try {
      const testQuery = `SELECT COUNT(*) as test_count FROM ${tableName} LIMIT 1`;
      const testResult = await query(testQuery);
      console.log(`[Tax Analytics] Table accessible, total rows: ${testResult.rows[0]?.test_count || 0}`);
    } catch (testError: any) {
      console.error(`[Tax Analytics] Cannot access table ${tableName}:`, testError.message);
      throw new Error(`Cannot access table: ${testError.message}`);
    }
    
    console.log(`[Tax Analytics] Executing analytics query...`);
    console.log(`[Tax Analytics] Query:`, analyticsQuery.substring(0, 200) + '...');
    const result = await query(analyticsQuery);
    console.log(`[Tax Analytics] Query executed successfully, rows: ${result.rows.length}`);
    
    if (result.rows.length === 0) {
      return res.json({
        success: true,
        data: {
          current_income: { amount: 0, count: 0 },
          current_arrears: { amount: 0, count: 0 },
          current_penalty: { amount: 0, count: 0 },
          penalty_arrears: { amount: 0, count: 0 },
          current_warrant: { amount: 0, count: 0 },
          warrant_arrears: { amount: 0, count: 0 },
          other_charges: { amount: 0, count: 0 },
          total_amount_due: { amount: 0, count: 0 },
        },
      });
    }

    const row = result.rows[0];
    console.log(`[Tax Analytics] Sample row data:`, Object.keys(row));
    
    // Format response to match widget structure
    // Handle numeric conversion safely
    const analyticsData = {
      current_income: {
        amount: parseFloat(String(row.current_income_amount || 0)) || 0,
        count: parseInt(String(row.current_income_count || 0), 10) || 0,
      },
      current_arrears: {
        amount: parseFloat(String(row.current_arrears_amount || 0)) || 0,
        count: parseInt(String(row.current_arrears_count || 0), 10) || 0,
      },
      current_penalty: {
        amount: parseFloat(String(row.current_penalty_amount || 0)) || 0,
        count: parseInt(String(row.current_penalty_count || 0), 10) || 0,
      },
      penalty_arrears: {
        amount: parseFloat(String(row.penalty_arrears_amount || 0)) || 0,
        count: parseInt(String(row.penalty_arrears_count || 0), 10) || 0,
      },
      current_warrant: {
        amount: parseFloat(String(row.current_warrant_amount || 0)) || 0,
        count: parseInt(String(row.current_warrant_count || 0), 10) || 0,
      },
      warrant_arrears: {
        amount: parseFloat(String(row.warrant_arrears_amount || 0)) || 0,
        count: parseInt(String(row.warrant_arrears_count || 0), 10) || 0,
      },
      other_charges: {
        amount: parseFloat(String(row.other_charges_amount || 0)) || 0,
        count: parseInt(String(row.other_charges_count || 0), 10) || 0,
      },
      total_amount_due: {
        amount: parseFloat(String(row.total_amount_due || 0)) || 0,
        count: parseInt(String(row.total_items || 0), 10) || 0,
      },
    };
    
    console.log(`[Tax Analytics] Formatted data:`, analyticsData);
    
    // Update cache
    taxAnalyticsCache = {
      data: analyticsData,
      timestamp: Date.now(),
    };
    
    console.log(`[Tax Analytics] Data cached for 15 minutes`);
    
    res.json({
      success: true,
      data: analyticsData,
      cached: false,
    });
  } catch (error: any) {
    console.error('Error fetching tax analytics:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error fetching tax analytics',
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
};

