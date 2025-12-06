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
 * Get all records from ekompaun_mpsp table
 * GET /api/ekompaun_mpsp
 */
export const getAllEkompaunMpsp = async (req: Request, res: Response) => {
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
    const tableName = await findTableName('ekompaun_mpsp');
    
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

    // Return data with pagination info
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
    console.error('Error fetching ekompaun_mpsp:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching ekompaun_mpsp records',
      error: error.message,
    });
  }
};

/**
 * Get a single record by ID from ekompaun_mpsp table
 * GET /api/ekompaun_mpsp/:id
 */
export const getEkompaunMpspById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Find the correct table name
    const tableName = await findTableName('ekompaun_mpsp');
    
    // Try common ID column names
    const idColumns = ['id', 'ekompaun_mpsp_id', 'ekompaun_id', 'gid', 'no_kompaun', 'kompaun_id'];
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
    console.error('Error fetching ekompaun_mpsp by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching ekompaun_mpsp record',
      error: error.message,
    });
  }
};

/**
 * Get table structure/metadata
 * GET /api/ekompaun_mpsp/structure
 */
export const getEkompaunMpspStructure = async (req: Request, res: Response) => {
  try {
    // Find the correct table name first
    const tableName = await findTableName('ekompaun_mpsp');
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
 * Get records filtered by year from ekompaun_mpsp table
 * GET /api/ekompaun_mpsp/year/:year
 */
export const getEkompaunMpspByYear = async (req: Request, res: Response) => {
  try {
    const { year } = req.params;
    const { page = '1', limit = '100', sortBy, sortOrder = 'ASC' } = req.query;

    // Validate year
    const yearNum = parseInt(year, 10);
    if (isNaN(yearNum) || yearNum < 1900 || yearNum > 2100) {
      return res.status(400).json({
        success: false,
        message: 'Invalid year. Year must be between 1900 and 2100',
      });
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    // Build ORDER BY clause
    let orderBy = '';
    if (sortBy) {
      const validSortOrder = sortOrder === 'DESC' ? 'DESC' : 'ASC';
      orderBy = `ORDER BY ${sortBy} ${validSortOrder}`;
    }

    // Find the correct table name
    const tableName = await findTableName('ekompaun_mpsp');

    // Try to find date/year column
    const tableNameOnly = tableName.replace(/^.*\./, '').replace(/"/g, '');
    const dateColumns = await query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE LOWER(table_name) = LOWER($1)
      AND (
        LOWER(column_name) LIKE '%tahun%' OR
        LOWER(column_name) LIKE '%year%' OR
        LOWER(column_name) LIKE '%tarikh%' OR
        LOWER(column_name) LIKE '%date%' OR
        LOWER(column_name) LIKE '%created%' OR
        LOWER(column_name) LIKE '%updated%'
      )
      ORDER BY 
        CASE 
          WHEN LOWER(column_name) LIKE '%tahun%' THEN 1
          WHEN LOWER(column_name) LIKE '%year%' THEN 2
          WHEN LOWER(column_name) LIKE '%tarikh%' THEN 3
          WHEN LOWER(column_name) LIKE '%date%' THEN 4
          ELSE 5
        END
      LIMIT 5
    `, [tableNameOnly]);

    if (dateColumns.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No date or year column found in table. Available columns can be checked via /api/ekompaun_mpsp/structure',
      });
    }

    // Use the first matching date column
    const dateColumn = dateColumns.rows[0].column_name;
    const dateColumnType = dateColumns.rows[0].data_type;

    // Check if table has geometry column
    let hasGeometry = false;
    try {
      const geomCheck = await query(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = $1 AND data_type = 'USER-DEFINED'
        AND udt_name = 'geometry'
        LIMIT 1
      `, [tableNameOnly]);
      hasGeometry = geomCheck.rows.length > 0;
    } catch (err) {
      hasGeometry = false;
    }

    // Build WHERE clause based on column type
    let whereClause = '';
    if (dateColumnType === 'integer' || dateColumnType === 'bigint' || dateColumnType === 'smallint') {
      // If it's already a year integer column
      whereClause = `${dateColumn} = $1`;
    } else if (dateColumnType === 'date' || dateColumnType === 'timestamp without time zone' || 
               dateColumnType === 'timestamp with time zone' || dateColumnType === 'timestamp') {
      // Extract year from date/timestamp
      whereClause = `EXTRACT(YEAR FROM ${dateColumn}) = $1`;
    } else if (dateColumnType === 'character varying' || dateColumnType === 'varchar' || 
               dateColumnType === 'text') {
      // If it's a string, try to match year pattern
      whereClause = `${dateColumn}::text LIKE $1 OR EXTRACT(YEAR FROM ${dateColumn}::date) = $2`;
    } else {
      // Try to cast to date and extract year
      whereClause = `EXTRACT(YEAR FROM ${dateColumn}::date) = $1`;
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM ${tableName} WHERE ${whereClause}`;
    const countParams = dateColumnType.includes('character') || dateColumnType.includes('varchar') || dateColumnType.includes('text')
      ? [`%${yearNum}%`, yearNum]
      : [yearNum];
    const countResult = await query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total, 10);

    // Build query - include geometry transformation if geometry column exists
    let dataQuery: string;
    const isStringColumn = dateColumnType.includes('character') || dateColumnType.includes('varchar') || dateColumnType.includes('text');
    let queryParams: any[];
    
    if (isStringColumn) {
      // For string columns, use $1 and $2 for year filter, $3 and $4 for limit/offset
      queryParams = [`%${yearNum}%`, yearNum, limitNum, offset];
      if (hasGeometry) {
        dataQuery = `
          SELECT 
            *,
            ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
            ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
            ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
          FROM ${tableName} 
          WHERE ${whereClause}
          ${orderBy}
          LIMIT $3 OFFSET $4
        `;
      } else {
        dataQuery = `
          SELECT *
          FROM ${tableName} 
          WHERE ${whereClause}
          ${orderBy}
          LIMIT $3 OFFSET $4
        `;
      }
    } else {
      // For date/integer columns, use $1 for year, $2 and $3 for limit/offset
      queryParams = [yearNum, limitNum, offset];
      if (hasGeometry) {
        dataQuery = `
          SELECT 
            *,
            ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
            ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
            ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
          FROM ${tableName} 
          WHERE ${whereClause}
          ${orderBy}
          LIMIT $2 OFFSET $3
        `;
      } else {
        dataQuery = `
          SELECT *
          FROM ${tableName} 
          WHERE ${whereClause}
          ${orderBy}
          LIMIT $2 OFFSET $3
        `;
      }
    }

    const result = await query(dataQuery, queryParams);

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
      filter: {
        year: yearNum,
        dateColumn: dateColumn,
      },
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('Error fetching ekompaun_mpsp by year:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching ekompaun_mpsp records by year',
      error: error.message,
    });
  }
};

/**
 * Get distinct jenis kompaun types from ekompaun_mpsp table
 * GET /api/ekompaun_mpsp/jenis-kompaun
 */
export const getJenisKompaunTypes = async (req: Request, res: Response) => {
  try {
    // Find the correct table name
    const tableName = await findTableName('ekompaun_mpsp');
    const tableNameOnly = tableName.replace(/^.*\./, '').replace(/"/g, '');

    // Try to find jenis kompaun column
    const jenisColumns = await query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE LOWER(table_name) = LOWER($1)
      AND (
        LOWER(column_name) LIKE '%jenis%kompaun%' OR
        LOWER(column_name) LIKE '%jenis_kompaun%' OR
        LOWER(column_name) LIKE '%jeniskompaun%' OR
        LOWER(column_name) LIKE '%type%kompaun%' OR
        LOWER(column_name) LIKE '%kompaun_type%'
      )
      ORDER BY 
        CASE 
          WHEN LOWER(column_name) LIKE '%jenis%kompaun%' THEN 1
          WHEN LOWER(column_name) LIKE '%jenis_kompaun%' THEN 2
          WHEN LOWER(column_name) LIKE '%jeniskompaun%' THEN 3
          ELSE 4
        END
      LIMIT 5
    `, [tableNameOnly]);

    if (jenisColumns.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No jenis kompaun column found in table. Available columns can be checked via /api/ekompaun_mpsp/structure',
      });
    }

    // Use the first matching column
    const jenisColumn = jenisColumns.rows[0].column_name;

    // Get distinct values with count
    const result = await query(`
      SELECT 
        ${jenisColumn} as jenis_kompaun,
        COUNT(*) as count
      FROM ${tableName}
      WHERE ${jenisColumn} IS NOT NULL
      GROUP BY ${jenisColumn}
      ORDER BY ${jenisColumn} ASC
    `);

    // Also get total count
    const totalResult = await query(`
      SELECT COUNT(*) as total
      FROM ${tableName}
      WHERE ${jenisColumn} IS NOT NULL
    `);
    const total = parseInt(totalResult.rows[0].total, 10);

    // Format response
    const types = result.rows.map((row: any) => ({
      jenis_kompaun: row.jenis_kompaun,
      count: parseInt(row.count, 10),
    }));

    res.json({
      success: true,
      column_name: jenisColumn,
      total_records: total,
      total_types: types.length,
      data: types,
    });
  } catch (error: any) {
    console.error('Error fetching jenis kompaun types:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching jenis kompaun types',
      error: error.message,
    });
  }
};

/**
 * Get distinct jenis kompaun types filtered by year from ekompaun_mpsp table
 * GET /api/ekompaun_mpsp/jenis-kompaun/year/:year
 */
export const getJenisKompaunTypesByYear = async (req: Request, res: Response) => {
  try {
    const { year } = req.params;

    // Validate year
    const yearNum = parseInt(year, 10);
    if (isNaN(yearNum) || yearNum < 1900 || yearNum > 2100) {
      return res.status(400).json({
        success: false,
        message: 'Invalid year. Year must be between 1900 and 2100',
      });
    }

    // Find the correct table name
    const tableName = await findTableName('ekompaun_mpsp');
    const tableNameOnly = tableName.replace(/^.*\./, '').replace(/"/g, '');

    // Try to find jenis kompaun column
    const jenisColumns = await query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE LOWER(table_name) = LOWER($1)
      AND (
        LOWER(column_name) LIKE '%jenis%kompaun%' OR
        LOWER(column_name) LIKE '%jenis_kompaun%' OR
        LOWER(column_name) LIKE '%jeniskompaun%' OR
        LOWER(column_name) LIKE '%type%kompaun%' OR
        LOWER(column_name) LIKE '%kompaun_type%'
      )
      ORDER BY 
        CASE 
          WHEN LOWER(column_name) LIKE '%jenis%kompaun%' THEN 1
          WHEN LOWER(column_name) LIKE '%jenis_kompaun%' THEN 2
          WHEN LOWER(column_name) LIKE '%jeniskompaun%' THEN 3
          ELSE 4
        END
      LIMIT 5
    `, [tableNameOnly]);

    if (jenisColumns.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No jenis kompaun column found in table. Available columns can be checked via /api/ekompaun_mpsp/structure',
      });
    }

    // Use the first matching column
    const jenisColumn = jenisColumns.rows[0].column_name;

    // Try to find date/year column
    const dateColumns = await query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE LOWER(table_name) = LOWER($1)
      AND (
        LOWER(column_name) LIKE '%tahun%' OR
        LOWER(column_name) LIKE '%year%' OR
        LOWER(column_name) LIKE '%tarikh%' OR
        LOWER(column_name) LIKE '%date%' OR
        LOWER(column_name) LIKE '%created%' OR
        LOWER(column_name) LIKE '%updated%'
      )
      ORDER BY 
        CASE 
          WHEN LOWER(column_name) LIKE '%tahun%' THEN 1
          WHEN LOWER(column_name) LIKE '%year%' THEN 2
          WHEN LOWER(column_name) LIKE '%tarikh%' THEN 3
          WHEN LOWER(column_name) LIKE '%date%' THEN 4
          ELSE 5
        END
      LIMIT 5
    `, [tableNameOnly]);

    if (dateColumns.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No date or year column found in table. Available columns can be checked via /api/ekompaun_mpsp/structure',
      });
    }

    // Use the first matching date column
    const dateColumn = dateColumns.rows[0].column_name;
    const dateColumnType = dateColumns.rows[0].data_type;

    // Build WHERE clause for year filter
    let yearWhereClause = '';
    let yearParams: any[] = [];
    
    if (dateColumnType === 'integer' || dateColumnType === 'bigint' || dateColumnType === 'smallint') {
      // If it's already a year integer column
      yearWhereClause = `${dateColumn} = $1`;
      yearParams = [yearNum];
    } else if (dateColumnType === 'date' || dateColumnType === 'timestamp without time zone' || 
               dateColumnType === 'timestamp with time zone' || dateColumnType === 'timestamp') {
      // Extract year from date/timestamp
      yearWhereClause = `EXTRACT(YEAR FROM ${dateColumn}) = $1`;
      yearParams = [yearNum];
    } else if (dateColumnType === 'character varying' || dateColumnType === 'varchar' || 
               dateColumnType === 'text') {
      // If it's a string, try to match year pattern
      yearWhereClause = `${dateColumn}::text LIKE $1 OR EXTRACT(YEAR FROM ${dateColumn}::date) = $2`;
      yearParams = [`%${yearNum}%`, yearNum];
    } else {
      // Try to cast to date and extract year
      yearWhereClause = `EXTRACT(YEAR FROM ${dateColumn}::date) = $1`;
      yearParams = [yearNum];
    }

    // Get distinct jenis kompaun values with count, filtered by year
    const result = await query(`
      SELECT 
        ${jenisColumn} as jenis_kompaun,
        COUNT(*) as count
      FROM ${tableName}
      WHERE ${jenisColumn} IS NOT NULL
        AND ${yearWhereClause}
      GROUP BY ${jenisColumn}
      ORDER BY ${jenisColumn} ASC
    `, yearParams);

    // Also get total count for the year
    const totalResult = await query(`
      SELECT COUNT(*) as total
      FROM ${tableName}
      WHERE ${jenisColumn} IS NOT NULL
        AND ${yearWhereClause}
    `, yearParams);
    const total = parseInt(totalResult.rows[0].total, 10);

    // Format response
    const types = result.rows.map((row: any) => ({
      jenis_kompaun: row.jenis_kompaun,
      count: parseInt(row.count, 10),
    }));

    res.json({
      success: true,
      filter: {
        year: yearNum,
        dateColumn: dateColumn,
      },
      column_name: jenisColumn,
      total_records: total,
      total_types: types.length,
      data: types,
    });
  } catch (error: any) {
    console.error('Error fetching jenis kompaun types by year:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching jenis kompaun types by year',
      error: error.message,
    });
  }
};

/**
 * Get summary totals for ekompaun_mpsp filtered by year 2025 and grouped by jenis kompaun
 * GET /api/ekompaun_mpsp/summary/2025
 * Returns only total numbers grouped by jenis kompaun
 */
export const getEkompaunMpspSummary2025 = async (req: Request, res: Response) => {
  try {
    const year = 2025; // Fixed to 2025 as per requirement
    
    // Find the correct table name
    const tableName = await findTableName('ekompaun_mpsp');
    const tableNameOnly = tableName.replace(/^.*\./, '').replace(/"/g, '');

    // Try to find jenis kompaun column
    const jenisColumns = await query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE LOWER(table_name) = LOWER($1)
      AND (
        LOWER(column_name) LIKE '%jenis%kompaun%' OR
        LOWER(column_name) LIKE '%jenis_kompaun%' OR
        LOWER(column_name) LIKE '%jeniskompaun%' OR
        LOWER(column_name) LIKE '%type%kompaun%' OR
        LOWER(column_name) LIKE '%kompaun_type%'
      )
      ORDER BY 
        CASE 
          WHEN LOWER(column_name) LIKE '%jenis%kompaun%' THEN 1
          WHEN LOWER(column_name) LIKE '%jenis_kompaun%' THEN 2
          WHEN LOWER(column_name) LIKE '%jeniskompaun%' THEN 3
          ELSE 4
        END
      LIMIT 5
    `, [tableNameOnly]);

    if (jenisColumns.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No jenis kompaun column found in table',
      });
    }

    const jenisColumn = jenisColumns.rows[0].column_name;

    // Try to find date/year column
    const dateColumns = await query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE LOWER(table_name) = LOWER($1)
      AND (
        LOWER(column_name) LIKE '%tahun%' OR
        LOWER(column_name) LIKE '%year%' OR
        LOWER(column_name) LIKE '%tarikh%' OR
        LOWER(column_name) LIKE '%date%' OR
        LOWER(column_name) LIKE '%created%' OR
        LOWER(column_name) LIKE '%updated%'
      )
      ORDER BY 
        CASE 
          WHEN LOWER(column_name) LIKE '%tahun%' THEN 1
          WHEN LOWER(column_name) LIKE '%year%' THEN 2
          WHEN LOWER(column_name) LIKE '%tarikh%' THEN 3
          WHEN LOWER(column_name) LIKE '%date%' THEN 4
          ELSE 5
        END
      LIMIT 5
    `, [tableNameOnly]);

    if (dateColumns.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No date or year column found in table',
      });
    }

    const dateColumn = dateColumns.rows[0].column_name;
    const dateColumnType = dateColumns.rows[0].data_type;

    // Build WHERE clause for year 2025
    let yearWhereClause = '';
    let yearParams: any[] = [];
    
    if (dateColumnType === 'integer' || dateColumnType === 'bigint' || dateColumnType === 'smallint') {
      yearWhereClause = `${dateColumn} = $1`;
      yearParams = [year];
    } else if (dateColumnType === 'date' || dateColumnType === 'timestamp without time zone' || 
               dateColumnType === 'timestamp with time zone' || dateColumnType === 'timestamp') {
      yearWhereClause = `EXTRACT(YEAR FROM ${dateColumn}) = $1`;
      yearParams = [year];
    } else if (dateColumnType === 'character varying' || dateColumnType === 'varchar' || 
               dateColumnType === 'text') {
      yearWhereClause = `${dateColumn}::text LIKE $1 OR EXTRACT(YEAR FROM ${dateColumn}::date) = $2`;
      yearParams = [`%${year}%`, year];
    } else {
      yearWhereClause = `EXTRACT(YEAR FROM ${dateColumn}::date) = $1`;
      yearParams = [year];
    }

    // Get totals grouped by jenis kompaun for year 2025
    const summaryQuery = `
      SELECT 
        ${jenisColumn} as jenis_kompaun,
        COUNT(*)::integer as total
      FROM ${tableName}
      WHERE ${jenisColumn} IS NOT NULL
        AND ${yearWhereClause}
      GROUP BY ${jenisColumn}
      ORDER BY ${jenisColumn} ASC
    `;

    console.log(`[Ekompaun Summary] Query: ${summaryQuery}`);
    console.log(`[Ekompaun Summary] Params:`, yearParams);
    
    const result = await query(summaryQuery, yearParams);

    // Format response to match sample JSON structure
    const summaryData = result.rows.map((row: any) => ({
      jenis_kompaun: row.jenis_kompaun,
      total: parseInt(String(row.total || 0), 10),
    }));

    // Also get overall total
    const totalResult = await query(`
      SELECT COUNT(*)::integer as total
      FROM ${tableName}
      WHERE ${jenisColumn} IS NOT NULL
        AND ${yearWhereClause}
    `, yearParams);
    
    const overallTotal = parseInt(String(totalResult.rows[0]?.total || 0), 10);

    // Return in format matching sample JSON structure
    res.json({
      ekompaun_mpsp: summaryData,
      summary: {
        year: year,
        total_records: overallTotal,
        jenis_kompaun_count: summaryData.length,
      },
    });
  } catch (error: any) {
    console.error('Error fetching ekompaun_mpsp summary for 2025:', error);
    res.status(500).json({
      ekompaun_mpsp: [],
      error: error.message,
    });
  }
};

/**
 * Search/filter records from ekompaun_mpsp table
 * GET /api/ekompaun_mpsp/search
 */
export const searchEkompaunMpsp = async (req: Request, res: Response) => {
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
    const tableName = await findTableName('ekompaun_mpsp');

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
    console.error('Error searching ekompaun_mpsp:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching ekompaun_mpsp records',
      error: error.message,
    });
  }
};

