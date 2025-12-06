"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchRoadMarkingLinear = exports.getRoadMarkingLinearStructure = exports.getRoadMarkingLinearById = exports.getAllRoadMarkingLinear = void 0;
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
 * Get all records from road_marking_linear table
 * GET /api/road_marking_linear
 */
const getAllRoadMarkingLinear = async (req, res) => {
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
        const tableName = await findTableName('road_marking_linear');
        // Get total count
        const countResult = await (0, database_1.query)(`SELECT COUNT(*) as total FROM ${tableName}`);
        const total = parseInt(countResult.rows[0].total, 10);
        // Get paginated data with geom converted to GeoJSON
        // For MULTILINESTRING geometry, extract start and end point coordinates
        const dataQuery = `
      SELECT 
        *,
        ST_Y(ST_StartPoint(ST_Transform(geom, 4326))) as latitude_s,
        ST_X(ST_StartPoint(ST_Transform(geom, 4326))) as longitude_s,
        ST_Y(ST_EndPoint(ST_Transform(geom, 4326))) as latitude_e,
        ST_X(ST_EndPoint(ST_Transform(geom, 4326))) as longitude_e,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
      FROM ${tableName} 
      WHERE geom IS NOT NULL
      ${orderBy}
      LIMIT $1 OFFSET $2
    `;
        const result = await (0, database_1.query)(dataQuery, [limitNum, offset]);
        // Process results to format geom properly
        const processedRows = result.rows.map((row) => {
            const { geom, geom_geojson, latitude_s, longitude_s, latitude_e, longitude_e, ...rest } = row;
            return {
                ...rest,
                geom: geom_geojson || geom, // Use GeoJSON if available, fallback to original
                latitude_s: row.latitude_s,
                longitude_s: row.longitude_s,
                latitude_e: row.latitude_e,
                longitude_e: row.longitude_e,
            };
        });
        // Return data in the format matching sample-json structure
        res.json({
            road_marking_linear: processedRows,
        });
    }
    catch (error) {
        console.error('Error fetching road_marking_linear:', error);
        res.status(500).json({
            road_marking_linear: [],
            error: error.message,
        });
    }
};
exports.getAllRoadMarkingLinear = getAllRoadMarkingLinear;
/**
 * Get a single record by ID from road_marking_linear table
 * GET /api/road_marking_linear/:id
 */
const getRoadMarkingLinearById = async (req, res) => {
    try {
        const { id } = req.params;
        // Find the correct table name
        const tableName = await findTableName('road_marking_linear');
        // Try common ID column names
        const idColumns = ['gid', 'id', 'road_marking_linear_id', 'objectid'];
        let result;
        let found = false;
        for (const column of idColumns) {
            try {
                const queryText = `
          SELECT 
            *,
            ST_Y(ST_StartPoint(ST_Transform(geom, 4326))) as latitude_s,
            ST_X(ST_StartPoint(ST_Transform(geom, 4326))) as longitude_s,
            ST_Y(ST_EndPoint(ST_Transform(geom, 4326))) as latitude_e,
            ST_X(ST_EndPoint(ST_Transform(geom, 4326))) as longitude_e,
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
                continue;
            }
        }
        if (!found || !result || result.rows.length === 0) {
            return res.status(404).json({
                road_marking_linear: [],
            });
        }
        // Process result to format geom properly
        const row = result.rows[0];
        const { geom, geom_geojson, latitude_s, longitude_s, latitude_e, longitude_e, ...rest } = row;
        const processedRow = {
            ...rest,
            geom: geom_geojson || geom,
            latitude_s: row.latitude_s,
            longitude_s: row.longitude_s,
            latitude_e: row.latitude_e,
            longitude_e: row.longitude_e,
        };
        res.json({
            road_marking_linear: [processedRow],
        });
    }
    catch (error) {
        console.error('Error fetching road_marking_linear by ID:', error);
        res.status(500).json({
            road_marking_linear: [],
            error: error.message,
        });
    }
};
exports.getRoadMarkingLinearById = getRoadMarkingLinearById;
/**
 * Get table structure/metadata
 * GET /api/road_marking_linear/structure
 */
const getRoadMarkingLinearStructure = async (req, res) => {
    try {
        const tableName = await findTableName('road_marking_linear');
        const tableNameOnly = tableName.replace(/^.*\./, '').replace(/"/g, '');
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
exports.getRoadMarkingLinearStructure = getRoadMarkingLinearStructure;
/**
 * Search/filter records from road_marking_linear table
 * GET /api/road_marking_linear/search
 */
const searchRoadMarkingLinear = async (req, res) => {
    try {
        const { field, value, page = '1', limit = '100' } = req.query;
        if (!field || !value) {
            return res.status(400).json({
                road_marking_linear: [],
                error: 'field and value query parameters are required',
            });
        }
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const offset = (pageNum - 1) * limitNum;
        const tableName = await findTableName('road_marking_linear');
        const countQuery = `SELECT COUNT(*) as total FROM ${tableName} WHERE ${field}::text ILIKE $1`;
        const countResult = await (0, database_1.query)(countQuery, [`%${value}%`]);
        const total = parseInt(countResult.rows[0].total, 10);
        const dataQuery = `
      SELECT 
        *,
        ST_Y(ST_StartPoint(ST_Transform(geom, 4326))) as latitude_s,
        ST_X(ST_StartPoint(ST_Transform(geom, 4326))) as longitude_s,
        ST_Y(ST_EndPoint(ST_Transform(geom, 4326))) as latitude_e,
        ST_X(ST_EndPoint(ST_Transform(geom, 4326))) as longitude_e,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json as geom_geojson
      FROM ${tableName} 
      WHERE ${field}::text ILIKE $1 AND geom IS NOT NULL
      LIMIT $2 OFFSET $3
    `;
        const result = await (0, database_1.query)(dataQuery, [`%${value}%`, limitNum, offset]);
        const processedRows = result.rows.map((row) => {
            const { geom, geom_geojson, latitude_s, longitude_s, latitude_e, longitude_e, ...rest } = row;
            return {
                ...rest,
                geom: geom_geojson || geom,
                latitude_s: row.latitude_s,
                longitude_s: row.longitude_s,
                latitude_e: row.latitude_e,
                longitude_e: row.longitude_e,
            };
        });
        res.json({
            road_marking_linear: processedRows,
        });
    }
    catch (error) {
        console.error('Error searching road_marking_linear:', error);
        res.status(500).json({
            road_marking_linear: [],
            error: error.message,
        });
    }
};
exports.searchRoadMarkingLinear = searchRoadMarkingLinear;
