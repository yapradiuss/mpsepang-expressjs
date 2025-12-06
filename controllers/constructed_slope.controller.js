"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchConstructedSlope = exports.getConstructedSlopeStructure = exports.getConstructedSlopeById = exports.getAllConstructedSlope = void 0;
const database_1 = require("../config/database");
/**
 * Helper function to find the correct table name
 * Tries different variations: with/without schema, case variations
 */
const findTableName = async (baseTableName) => {
    const variations = [
        `layers.${baseTableName}`,
        `layers."${baseTableName}"`,
        baseTableName,
        baseTableName.toLowerCase(),
        `"${baseTableName}"`,
    ];
    for (const tableName of variations) {
        try {
            await (0, database_1.query)(`SELECT 1 FROM ${tableName} LIMIT 1`);
            return tableName;
        }
        catch (err) {
            continue;
        }
    }
    throw new Error(`Table "${baseTableName}" not found. Use /api/db/tables to list available tables.`);
};
/**
 * Get all records from constructed_slope table
 * GET /api/constructed_slope
 */
const getAllConstructedSlope = async (req, res) => {
    try {
        const { page = '1', limit = '100', sortBy, sortOrder = 'ASC' } = req.query;
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const offset = (pageNum - 1) * limitNum;
        // Build ORDER BY clause
        let orderBy = '';
        if (sortBy) {
            const validSortOrder = sortOrder === 'DESC' ? 'DESC' : 'ASC';
            orderBy = `ORDER BY ${sortBy} ${validSortOrder}`;
        }
        // Find the correct table name (handles schema, case variations)
        const tableName = await findTableName('constructed_slope');
        // Get total count
        const countResult = await (0, database_1.query)(`SELECT COUNT(*) as total FROM ${tableName}`);
        const total = parseInt(countResult.rows[0].total, 10);
        // Get paginated data with geom converted to GeoJSON
        // For MULTILINESTRING M, we'll convert to GeoJSON
        // The database already has latitude_s, longitude_, latitude_e, longitude1 columns
        const dataQuery = `
      SELECT 
        *,
        ST_Y(ST_StartPoint(ST_Transform(geom, 4326))) as latitude_s_geom,
        ST_X(ST_StartPoint(ST_Transform(geom, 4326))) as longitude_s_geom,
        ST_Y(ST_EndPoint(ST_Transform(geom, 4326))) as latitude_e_geom,
        ST_X(ST_EndPoint(ST_Transform(geom, 4326))) as longitude_e_geom,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
      FROM ${tableName} 
      ${orderBy}
      LIMIT $1 OFFSET $2
    `;
        const result = await (0, database_1.query)(dataQuery, [limitNum, offset]);
        // Process results to format geom properly
        const processedRows = result.rows.map((row) => {
            const { geom, geom_geojson, latitude_s_geom, longitude_s_geom, latitude_e_geom, longitude_e_geom, ...rest } = row;
            return {
                ...rest,
                geom: geom_geojson || geom,
                // Prioritize existing lat/lon fields, fallback to extracted if needed
                latitude_s: row.latitude_s !== undefined ? row.latitude_s : latitude_s_geom,
                longitude_: row.longitude_ !== undefined ? row.longitude_ : longitude_s_geom,
                latitude_e: row.latitude_e !== undefined ? row.latitude_e : latitude_e_geom,
                longitude1: row.longitude1 !== undefined ? row.longitude1 : longitude_e_geom,
            };
        });
        // Return data in the format matching sample-json structure
        res.json({
            constructed_slope: processedRows,
        });
    }
    catch (error) {
        console.error('Error fetching constructed_slope:', error);
        res.status(500).json({
            constructed_slope: [],
            error: error.message,
        });
    }
};
exports.getAllConstructedSlope = getAllConstructedSlope;
/**
 * Get a single record by ID from constructed_slope table
 * GET /api/constructed_slope/:id
 */
const getConstructedSlopeById = async (req, res) => {
    try {
        const { id } = req.params;
        // Find the correct table name
        const tableName = await findTableName('constructed_slope');
        // Try common ID column names (gid is the primary key based on sample JSON)
        const idColumns = ['gid', 'id', 'constructed_slope_id', 'objectid'];
        let result;
        let found = false;
        for (const column of idColumns) {
            try {
                const queryText = `
          SELECT 
            *,
            ST_Y(ST_StartPoint(ST_Transform(geom, 4326))) as latitude_s_geom,
            ST_X(ST_StartPoint(ST_Transform(geom, 4326))) as longitude_s_geom,
            ST_Y(ST_EndPoint(ST_Transform(geom, 4326))) as latitude_e_geom,
            ST_X(ST_EndPoint(ST_Transform(geom, 4326))) as longitude_e_geom,
            ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
          FROM ${tableName} 
          WHERE ${column} = $1 
          LIMIT 1
        `;
                result = await (0, database_1.query)(queryText, [id]);
                if (result.rows.length > 0) {
                    found = true;
                    break;
                }
            }
            catch (err) {
                // Column doesn't exist, try next
                continue;
            }
        }
        if (!found || !result || result.rows.length === 0) {
            return res.status(404).json({
                constructed_slope: [],
            });
        }
        // Process result to format geom properly
        const row = result.rows[0];
        const { geom, geom_geojson, latitude_s_geom, longitude_s_geom, latitude_e_geom, longitude_e_geom, ...rest } = row;
        const processedRow = {
            ...rest,
            geom: geom_geojson || geom,
            latitude_s: row.latitude_s !== undefined ? row.latitude_s : latitude_s_geom,
            longitude_: row.longitude_ !== undefined ? row.longitude_ : longitude_s_geom,
            latitude_e: row.latitude_e !== undefined ? row.latitude_e : latitude_e_geom,
            longitude1: row.longitude1 !== undefined ? row.longitude1 : longitude_e_geom,
        };
        // Return data in the format matching sample-json structure
        res.json({
            constructed_slope: [processedRow],
        });
    }
    catch (error) {
        console.error('Error fetching constructed_slope by ID:', error);
        res.status(500).json({
            constructed_slope: [],
            error: error.message,
        });
    }
};
exports.getConstructedSlopeById = getConstructedSlopeById;
/**
 * Get table structure/metadata
 * GET /api/constructed_slope/structure
 */
const getConstructedSlopeStructure = async (req, res) => {
    try {
        // Find the correct table name first
        const tableName = await findTableName('constructed_slope');
        const tableNameOnly = tableName.replace(/^.*\./, '').replace(/"/g, ''); // Extract just table name
        const result = await (0, database_1.query)(`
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
        // Structure endpoint returns metadata, not in constructed_slope format
        res.json({
            success: true,
            data: result.rows,
        });
    }
    catch (error) {
        console.error('Error fetching table structure:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching table structure',
            error: error.message,
        });
    }
};
exports.getConstructedSlopeStructure = getConstructedSlopeStructure;
/**
 * Search/filter records from constructed_slope table
 * GET /api/constructed_slope/search
 */
const searchConstructedSlope = async (req, res) => {
    try {
        const { field, value, page = '1', limit = '100' } = req.query;
        if (!field || !value) {
            return res.status(400).json({
                constructed_slope: [],
                error: 'field and value query parameters are required',
            });
        }
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const offset = (pageNum - 1) * limitNum;
        // Find the correct table name
        const tableName = await findTableName('constructed_slope');
        // Get total count
        const countQuery = `SELECT COUNT(*) as total FROM ${tableName} WHERE ${field}::text ILIKE $1`;
        const countResult = await (0, database_1.query)(countQuery, [`%${value}%`]);
        const total = parseInt(countResult.rows[0].total, 10);
        // Get filtered data with geom converted to GeoJSON
        const dataQuery = `
      SELECT 
        *,
        ST_Y(ST_StartPoint(ST_Transform(geom, 4326))) as latitude_s_geom,
        ST_X(ST_StartPoint(ST_Transform(geom, 4326))) as longitude_s_geom,
        ST_Y(ST_EndPoint(ST_Transform(geom, 4326))) as latitude_e_geom,
        ST_X(ST_EndPoint(ST_Transform(geom, 4326))) as longitude_e_geom,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
      FROM ${tableName} 
      WHERE ${field}::text ILIKE $1
      LIMIT $2 OFFSET $3
    `;
        const result = await (0, database_1.query)(dataQuery, [`%${value}%`, limitNum, offset]);
        // Process results to format geom properly
        const processedRows = result.rows.map((row) => {
            const { geom, geom_geojson, latitude_s_geom, longitude_s_geom, latitude_e_geom, longitude_e_geom, ...rest } = row;
            return {
                ...rest,
                geom: geom_geojson || geom,
                latitude_s: row.latitude_s !== undefined ? row.latitude_s : latitude_s_geom,
                longitude_: row.longitude_ !== undefined ? row.longitude_ : longitude_s_geom,
                latitude_e: row.latitude_e !== undefined ? row.latitude_e : latitude_e_geom,
                longitude1: row.longitude1 !== undefined ? row.longitude1 : longitude_e_geom,
            };
        });
        // Return data in the format matching sample-json structure
        res.json({
            constructed_slope: processedRows,
        });
    }
    catch (error) {
        console.error('Error searching constructed_slope:', error);
        res.status(500).json({
            constructed_slope: [],
            error: error.message,
        });
    }
};
exports.searchConstructedSlope = searchConstructedSlope;
