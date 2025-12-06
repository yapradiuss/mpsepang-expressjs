"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchBlokPerancangan = exports.getBlokPerancanganStructure = exports.getBlokPerancanganById = exports.getAllBlokPerancangan = void 0;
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
 * Get all records from blok_perancangan table
 * GET /api/blok_perancangan
 */
const getAllBlokPerancangan = async (req, res) => {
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
        const tableName = await findTableName('blok_perancangan');
        // Get total count
        const countResult = await (0, database_1.query)(`SELECT COUNT(*) as total FROM ${tableName}`);
        const total = parseInt(countResult.rows[0].total, 10);
        // Get paginated data with geom converted to lat/lon
        // Transform geometry to WGS84 (EPSG:4326) and extract centroid coordinates
        const dataQuery = `
      SELECT 
        *,
        ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
        ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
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
                latitude: row.latitude,
                longitude: row.longitude,
            };
        });
        // Return data in the format matching sample-json structure
        res.json({
            blok_perancangan: processedRows,
        });
    }
    catch (error) {
        console.error('Error fetching blok_perancangan:', error);
        res.status(500).json({
            blok_perancangan: [],
            error: error.message,
        });
    }
};
exports.getAllBlokPerancangan = getAllBlokPerancangan;
/**
 * Get a single record by ID from blok_perancangan table
 * GET /api/blok_perancangan/:id
 */
const getBlokPerancanganById = async (req, res) => {
    try {
        const { id } = req.params;
        // First, try to find the primary key column
        // Common patterns: id, blok_perancangan_id, etc.
        // We'll try multiple common column names
        let result;
        let found = false;
        // Find the correct table name
        const tableName = await findTableName('blok_perancangan');
        // Try common ID column names
        const idColumns = ['id', 'blok_perancangan_id', 'blok_id', 'gid'];
        for (const column of idColumns) {
            try {
                const queryText = `
          SELECT 
            *,
            ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
            ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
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
        if (!found) {
            // If no common ID column works, try to get table structure and use the first column
            const tableInfo = await (0, database_1.query)(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = 'blok_perancangan' OR LOWER(table_name) = 'blok_perancangan'
        ORDER BY ordinal_position 
        LIMIT 1
      `);
            if (tableInfo.rows.length > 0) {
                const firstColumn = tableInfo.rows[0].column_name;
                result = await (0, database_1.query)(`SELECT 
            *,
            ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
            ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
            ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
          FROM ${tableName} 
          WHERE ${firstColumn} = $1 
          LIMIT 1`, [id]);
                found = result.rows.length > 0;
            }
        }
        if (!found || !result || result.rows.length === 0) {
            return res.status(404).json({
                blok_perancangan: [],
            });
        }
        // Process result to format geom properly
        const row = result.rows[0];
        const { geom, geom_geojson, ...rest } = row;
        const processedRow = {
            ...rest,
            geom: geom_geojson || geom,
            latitude: row.latitude,
            longitude: row.longitude,
        };
        // Return data in the format matching sample-json structure
        res.json({
            blok_perancangan: [processedRow],
        });
    }
    catch (error) {
        console.error('Error fetching blok_perancangan by ID:', error);
        res.status(500).json({
            blok_perancangan: [],
            error: error.message,
        });
    }
};
exports.getBlokPerancanganById = getBlokPerancanganById;
/**
 * Get table structure/metadata
 * GET /api/blok_perancangan/structure
 */
const getBlokPerancanganStructure = async (req, res) => {
    try {
        // Find the correct table name first
        const tableName = await findTableName('blok_perancangan');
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
        // Structure endpoint returns metadata, not in blok_perancangan format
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
exports.getBlokPerancanganStructure = getBlokPerancanganStructure;
/**
 * Search/filter records from blok_perancangan table
 * GET /api/blok_perancangan/search
 */
const searchBlokPerancangan = async (req, res) => {
    try {
        const { field, value, page = '1', limit = '100' } = req.query;
        if (!field || !value) {
            return res.status(400).json({
                blok_perancangan: [],
                error: 'field and value query parameters are required',
            });
        }
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const offset = (pageNum - 1) * limitNum;
        // Find the correct table name
        const tableName = await findTableName('blok_perancangan');
        // Get total count
        const countQuery = `SELECT COUNT(*) as total FROM ${tableName} WHERE ${field}::text ILIKE $1`;
        const countResult = await (0, database_1.query)(countQuery, [`%${value}%`]);
        const total = parseInt(countResult.rows[0].total, 10);
        // Get filtered data with geom converted to lat/lon
        const dataQuery = `
      SELECT 
        *,
        ST_Y(ST_Centroid(ST_Transform(geom, 4326))) as latitude,
        ST_X(ST_Centroid(ST_Transform(geom, 4326))) as longitude,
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
                latitude: row.latitude,
                longitude: row.longitude,
            };
        });
        // Return data in the format matching sample-json structure
        res.json({
            blok_perancangan: processedRows,
        });
    }
    catch (error) {
        console.error('Error searching blok_perancangan:', error);
        res.status(500).json({
            blok_perancangan: [],
            error: error.message,
        });
    }
};
exports.searchBlokPerancangan = searchBlokPerancangan;
