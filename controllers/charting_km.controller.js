"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchChartingKm = exports.getChartingKmStructure = exports.getChartingKmById = exports.getAllChartingKm = void 0;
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
 * Get all records from charting_km table
 * GET /api/charting_km
 */
const getAllChartingKm = async (req, res) => {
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
        const tableName = await findTableName('charting_km');
        // Get total count
        const countResult = await (0, database_1.query)(`SELECT COUNT(*) as total FROM ${tableName}`);
        const total = parseInt(countResult.rows[0].total, 10);
        // Get paginated data with geom converted to GeoJSON
        // For MULTIPOLYGON geometry, convert to GeoJSON
        const dataQuery = `
      SELECT 
        *,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
      FROM ${tableName} 
      ${orderBy}
      LIMIT $1 OFFSET $2
    `;
        const result = await (0, database_1.query)(dataQuery, [limitNum, offset]);
        // Process results to format geom properly
        const processedRows = result.rows.map((row) => {
            const { geom, geom_geojson, ...rest } = row;
            return {
                ...rest,
                geom: geom_geojson || geom, // Use GeoJSON if available, fallback to original
            };
        });
        // Return data in the format matching sample-json structure
        res.json({
            charting_km: processedRows,
        });
    }
    catch (error) {
        console.error('Error fetching charting_km:', error);
        res.status(500).json({
            charting_km: [],
            error: error.message,
        });
    }
};
exports.getAllChartingKm = getAllChartingKm;
/**
 * Get a single record by ID from charting_km table
 * GET /api/charting_km/:id
 */
const getChartingKmById = async (req, res) => {
    try {
        const { id } = req.params;
        // Find the correct table name
        const tableName = await findTableName('charting_km');
        // Try common ID column names (gid is the primary key based on sample JSON)
        const idColumns = ['gid', 'id', 'charting_km_id'];
        let result;
        let found = false;
        for (const column of idColumns) {
            try {
                const queryText = `
          SELECT 
            *,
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
                charting_km: [],
            });
        }
        // Process result to format geom properly
        const row = result.rows[0];
        const { geom, geom_geojson, ...rest } = row;
        const processedRow = {
            ...rest,
            geom: geom_geojson || geom,
        };
        // Return data in the format matching sample-json structure
        res.json({
            charting_km: [processedRow],
        });
    }
    catch (error) {
        console.error('Error fetching charting_km by ID:', error);
        res.status(500).json({
            charting_km: [],
            error: error.message,
        });
    }
};
exports.getChartingKmById = getChartingKmById;
/**
 * Get table structure/metadata
 * GET /api/charting_km/structure
 */
const getChartingKmStructure = async (req, res) => {
    try {
        // Find the correct table name first
        const tableName = await findTableName('charting_km');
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
        // Structure endpoint returns metadata, not in charting_km format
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
exports.getChartingKmStructure = getChartingKmStructure;
/**
 * Search/filter records from charting_km table
 * GET /api/charting_km/search
 */
const searchChartingKm = async (req, res) => {
    try {
        const { field, value, page = '1', limit = '100' } = req.query;
        if (!field || !value) {
            return res.status(400).json({
                charting_km: [],
                error: 'field and value query parameters are required',
            });
        }
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const offset = (pageNum - 1) * limitNum;
        // Find the correct table name
        const tableName = await findTableName('charting_km');
        // Get total count
        const countQuery = `SELECT COUNT(*) as total FROM ${tableName} WHERE ${field}::text ILIKE $1`;
        const countResult = await (0, database_1.query)(countQuery, [`%${value}%`]);
        const total = parseInt(countResult.rows[0].total, 10);
        // Get filtered data with geom converted to GeoJSON
        const dataQuery = `
      SELECT 
        *,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
      FROM ${tableName} 
      WHERE ${field}::text ILIKE $1
      LIMIT $2 OFFSET $3
    `;
        const result = await (0, database_1.query)(dataQuery, [`%${value}%`, limitNum, offset]);
        // Process results to format geom properly
        const processedRows = result.rows.map((row) => {
            const { geom, geom_geojson, ...rest } = row;
            return {
                ...rest,
                geom: geom_geojson || geom,
            };
        });
        // Return data in the format matching sample-json structure
        res.json({
            charting_km: processedRows,
        });
    }
    catch (error) {
        console.error('Error searching charting_km:', error);
        res.status(500).json({
            charting_km: [],
            error: error.message,
        });
    }
};
exports.searchChartingKm = searchChartingKm;
