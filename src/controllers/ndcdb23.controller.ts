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
 * Get all records from ndcdb23 table (LIMITED to 100 rows)
 * GET /api/ndcdb23
 */
export const getAllNdcdb23 = async (req: Request, res: Response) => {
  try {
    const { sortBy, sortOrder = 'ASC' } = req.query;

    // Build ORDER BY clause
    let orderBy = '';
    if (sortBy) {
      const validSortOrder = sortOrder === 'DESC' ? 'DESC' : 'ASC';
      orderBy = `ORDER BY ${sortBy} ${validSortOrder}`;
    } else {
      // Default ordering by gid if no sortBy specified
      orderBy = 'ORDER BY gid ASC';
    }

    // Find the correct table name (handles schema, case variations)
    const tableName = await findTableName('ndcdb23');

    // Get data with geom converted to GeoJSON (LIMITED to 100 rows)
    // For MULTIPOLYGON geometry, extract centroid coordinates
    const dataQuery = `
      SELECT 
        *,
        ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
        ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
      FROM ${tableName} 
      WHERE geom IS NOT NULL
      ${orderBy}
      LIMIT 100
    `;
    
    const result = await query(dataQuery);
    
    // Process results to format geom properly
    const processedRows = result.rows.map((row: any) => {
      const { geom, geom_geojson, latitude, longitude, ...rest } = row;
      return {
        ...rest,
        geom: geom_geojson || geom, // Use GeoJSON if available, fallback to original
        latitude: row.latitude,
        longitude: row.longitude,
      };
    });

    // Return data in the format matching sample-json structure
    res.json({
      ndcdb23: processedRows,
    });
  } catch (error: any) {
    console.error('Error fetching ndcdb23:', error);
    res.status(500).json({
      ndcdb23: [],
      error: error.message,
    });
  }
};

/**
 * Get a single record by ID from ndcdb23 table
 * GET /api/ndcdb23/:id
 */
export const getNdcdb23ById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Find the correct table name
    const tableName = await findTableName('ndcdb23');
    
    // Try common ID column names (gid is the primary key based on sample JSON)
    const idColumns = ['gid', 'id', 'ndcdb23_id', 'objectid'];
    
    let result;
    let found = false;
    
    for (const column of idColumns) {
      try {
        const queryText = `
          SELECT 
            *,
            ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
            ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
            ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
          FROM ${tableName} 
          WHERE ${column} = $1 AND geom IS NOT NULL
          LIMIT 1
        `;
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

    if (!found || !result || result.rows.length === 0) {
      return res.status(404).json({
        ndcdb23: [],
      });
    }

    // Process result to format geom properly
    const row = result.rows[0];
    const { geom, geom_geojson, latitude, longitude, ...rest } = row;
    const processedRow = {
      ...rest,
      geom: geom_geojson || geom,
      latitude: row.latitude,
      longitude: row.longitude,
    };

    // Return data in the format matching sample-json structure
    res.json({
      ndcdb23: [processedRow],
    });
  } catch (error: any) {
    console.error('Error fetching ndcdb23 by ID:', error);
    res.status(500).json({
      ndcdb23: [],
      error: error.message,
    });
  }
};

/**
 * Get table structure/metadata
 * GET /api/ndcdb23/structure
 */
export const getNdcdb23Structure = async (req: Request, res: Response) => {
  try {
    // Find the correct table name first
    const tableName = await findTableName('ndcdb23');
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

    // Structure endpoint returns metadata, not in ndcdb23 format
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
 * Search/filter records from ndcdb23 table (NO PAGINATION - returns all matching results)
 * GET /api/ndcdb23/search
 */
export const searchNdcdb23 = async (req: Request, res: Response) => {
  try {
    const { field, value } = req.query;

    if (!field || !value) {
      return res.status(400).json({
        ndcdb23: [],
        error: 'field and value query parameters are required',
      });
    }

    // Find the correct table name
    const tableName = await findTableName('ndcdb23');

    // Get filtered data with geom converted to GeoJSON (NO PAGINATION)
    const dataQuery = `
      SELECT 
        *,
        ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
        ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
      FROM ${tableName} 
      WHERE ${field}::text ILIKE $1 AND geom IS NOT NULL
    `;
    
    const result = await query(dataQuery, [`%${value}%`]);
    
    // Process results to format geom properly
    const processedRows = result.rows.map((row: any) => {
      const { geom, geom_geojson, latitude, longitude, ...rest } = row;
      return {
        ...rest,
        geom: geom_geojson || geom,
        latitude: row.latitude,
        longitude: row.longitude,
      };
    });

    // Return data in the format matching sample-json structure
    res.json({
      ndcdb23: processedRows,
    });
  } catch (error: any) {
    console.error('Error searching ndcdb23:', error);
    res.status(500).json({
      ndcdb23: [],
      error: error.message,
    });
  }
};

