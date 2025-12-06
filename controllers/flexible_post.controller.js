"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchFlexiblePost = exports.getFlexiblePostStructure = exports.getFlexiblePostById = exports.getAllFlexiblePost = void 0;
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
 * Get all records from flexible_post table
 * GET /api/flexible_post
 */
const getAllFlexiblePost = async (req, res) => {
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
        const tableName = await findTableName('flexible_post');
        // Get total count
        const countResult = await (0, database_1.query)(`SELECT COUNT(*) as total FROM ${tableName}`);
        const total = parseInt(countResult.rows[0].total, 10);
        // Get paginated data with geom converted to GeoJSON
        // For MULTILINESTRING M geometry, extract start point coordinates
        // Use ST_Force2D to remove M dimension before extracting coordinates
        const dataQuery = `
      SELECT 
        *,
        ST_Y(ST_StartPoint(ST_Force2D(ST_GeometryN(ST_Transform(geom, 4326), 1)))) as latitude,
        ST_X(ST_StartPoint(ST_Force2D(ST_GeometryN(ST_Transform(geom, 4326), 1)))) as longitude,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
      FROM ${tableName} 
      WHERE geom IS NOT NULL
      ${orderBy}
      LIMIT $1 OFFSET $2
    `;
        const result = await (0, database_1.query)(dataQuery, [limitNum, offset]);
        // Process results to format geom properly
        const processedRows = result.rows.map((row) => {
            const { geom, geom_geojson, latitude, longitude, ...rest } = row;
            return {
                ...rest,
                // Prioritize existing latitude/longitude fields, fallback to extracted if needed
                latitude: row.latitude !== undefined ? row.latitude : (latitude || null),
                longitude: row.longitude !== undefined ? row.longitude : (longitude || null),
                geom: geom_geojson || geom, // Use GeoJSON if available, fallback to original
            };
        });
        // Return data in the format matching sample-json structure
        res.json({
            flexible_post: processedRows,
        });
    }
    catch (error) {
        console.error('Error fetching flexible_post:', error);
        res.status(500).json({
            flexible_post: [],
            error: error.message,
        });
    }
};
exports.getAllFlexiblePost = getAllFlexiblePost;
/**
 * Get a single record by ID from flexible_post table
 * GET /api/flexible_post/:id
 */
const getFlexiblePostById = async (req, res) => {
    try {
        const { id } = req.params;
        // Find the correct table name
        const tableName = await findTableName('flexible_post');
        // Try common ID column names
        const idColumns = ['gid', 'id', 'flexible_post_id', 'objectid'];
        let result;
        let found = false;
        for (const column of idColumns) {
            try {
                const queryText = `
          SELECT 
            *,
            ST_Y(ST_StartPoint(ST_Force2D(ST_GeometryN(ST_Transform(geom, 4326), 1)))) as latitude,
            ST_X(ST_StartPoint(ST_Force2D(ST_GeometryN(ST_Transform(geom, 4326), 1)))) as longitude,
            ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
          FROM ${tableName} 
          WHERE ${column} = $1 AND geom IS NOT NULL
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
                flexible_post: [],
            });
        }
        // Process result to format geom properly
        const row = result.rows[0];
        const { geom, geom_geojson, latitude, longitude, ...rest } = row;
        const processedRow = {
            ...rest,
            latitude: row.latitude !== undefined ? row.latitude : (latitude || null),
            longitude: row.longitude !== undefined ? row.longitude : (longitude || null),
            geom: geom_geojson || geom,
        };
        // Return data in the format matching sample-json structure
        res.json({
            flexible_post: [processedRow],
        });
    }
    catch (error) {
        console.error('Error fetching flexible_post by ID:', error);
        res.status(500).json({
            flexible_post: [],
            error: error.message,
        });
    }
};
exports.getFlexiblePostById = getFlexiblePostById;
/**
 * Get table structure/metadata
 * GET /api/flexible_post/structure
 */
const getFlexiblePostStructure = async (req, res) => {
    try {
        // Find the correct table name first
        const tableName = await findTableName('flexible_post');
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
        // Structure endpoint returns metadata, not in flexible_post format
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
exports.getFlexiblePostStructure = getFlexiblePostStructure;
/**
 * Search/filter records from flexible_post table
 * GET /api/flexible_post/search
 */
const searchFlexiblePost = async (req, res) => {
    try {
        const { field, value, page = '1', limit = '100' } = req.query;
        if (!field || !value) {
            return res.status(400).json({
                flexible_post: [],
                error: 'field and value query parameters are required',
            });
        }
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const offset = (pageNum - 1) * limitNum;
        // Find the correct table name
        const tableName = await findTableName('flexible_post');
        // Get total count
        const countQuery = `SELECT COUNT(*) as total FROM ${tableName} WHERE ${field}::text ILIKE $1`;
        const countResult = await (0, database_1.query)(countQuery, [`%${value}%`]);
        const total = parseInt(countResult.rows[0].total, 10);
        // Get filtered data with geom converted to GeoJSON
        const dataQuery = `
      SELECT 
        *,
        ST_Y(ST_StartPoint(ST_Force2D(ST_GeometryN(ST_Transform(geom, 4326), 1)))) as latitude,
        ST_X(ST_StartPoint(ST_Force2D(ST_GeometryN(ST_Transform(geom, 4326), 1)))) as longitude,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
      FROM ${tableName} 
      WHERE ${field}::text ILIKE $1 AND geom IS NOT NULL
      LIMIT $2 OFFSET $3
    `;
        const result = await (0, database_1.query)(dataQuery, [`%${value}%`, limitNum, offset]);
        // Process results to format geom properly
        const processedRows = result.rows.map((row) => {
            const { geom, geom_geojson, latitude, longitude, ...rest } = row;
            return {
                ...rest,
                latitude: row.latitude !== undefined ? row.latitude : (latitude || null),
                longitude: row.longitude !== undefined ? row.longitude : (longitude || null),
                geom: geom_geojson || geom,
            };
        });
        // Return data in the format matching sample-json structure
        res.json({
            flexible_post: processedRows,
        });
    }
    catch (error) {
        console.error('Error searching flexible_post:', error);
        res.status(500).json({
            flexible_post: [],
            error: error.message,
        });
    }
};
exports.searchFlexiblePost = searchFlexiblePost;
