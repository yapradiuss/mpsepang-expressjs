"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchBridge = exports.getBridgeStructure = exports.getBridgeById = exports.getAllBridge = void 0;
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
 * Get all records from bridge table
 * GET /api/bridge
 */
const getAllBridge = async (req, res) => {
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
        const tableName = await findTableName('bridge');
        // Get total count
        const countResult = await (0, database_1.query)(`SELECT COUNT(*) as total FROM ${tableName}`);
        const total = parseInt(countResult.rows[0].total, 10);
        // Get paginated data with geom converted to GeoJSON
        // For MULTILINESTRING M, we'll convert to GeoJSON
        // The database already has latitude_s, longitude_, latitude_e, longitude1 columns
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
            bridge: processedRows,
        });
    }
    catch (error) {
        console.error('Error fetching bridge:', error);
        res.status(500).json({
            bridge: [],
            error: error.message,
        });
    }
};
exports.getAllBridge = getAllBridge;
/**
 * Get a single record by ID from bridge table
 * GET /api/bridge/:id
 */
const getBridgeById = async (req, res) => {
    try {
        const { id } = req.params;
        // Find the correct table name
        const tableName = await findTableName('bridge');
        // Try common ID column names (gid is the primary key based on sample JSON)
        const idColumns = ['gid', 'id', 'bridge_id', 'objectid'];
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
                bridge: [],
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
            bridge: [processedRow],
        });
    }
    catch (error) {
        console.error('Error fetching bridge by ID:', error);
        res.status(500).json({
            bridge: [],
            error: error.message,
        });
    }
};
exports.getBridgeById = getBridgeById;
/**
 * Get table structure/metadata
 * GET /api/bridge/structure
 */
const getBridgeStructure = async (req, res) => {
    try {
        // Find the correct table name first
        const tableName = await findTableName('bridge');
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
        // Structure endpoint returns metadata, not in bridge format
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
exports.getBridgeStructure = getBridgeStructure;
/**
 * Search/filter records from bridge table
 * GET /api/bridge/search
 */
const searchBridge = async (req, res) => {
    try {
        const { field, value, page = '1', limit = '100' } = req.query;
        if (!field || !value) {
            return res.status(400).json({
                bridge: [],
                error: 'field and value query parameters are required',
            });
        }
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const offset = (pageNum - 1) * limitNum;
        // Find the correct table name
        const tableName = await findTableName('bridge');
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
            bridge: processedRows,
        });
    }
    catch (error) {
        console.error('Error searching bridge:', error);
        res.status(500).json({
            bridge: [],
            error: error.message,
        });
    }
};
exports.searchBridge = searchBridge;
