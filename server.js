"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const database_1 = require("./config/database");
const mysql_1 = require("./config/mysql");
// Import routes
const blok_perancangan_routes_1 = __importDefault(require("./routes/blok_perancangan/blok_perancangan.routes"));
const bridge_routes_1 = __importDefault(require("./routes/bridge/bridge.routes"));
const cctv_routes_1 = __importDefault(require("./routes/cctv/cctv.routes"));
const charting_km_routes_1 = __importDefault(require("./routes/charting_km/charting_km.routes"));
const constructed_slope_routes_1 = __importDefault(require("./routes/constructed_slope/constructed_slope.routes"));
const drainage_routes_1 = __importDefault(require("./routes/drainage/drainage.routes"));
const earth_work_routes_1 = __importDefault(require("./routes/earth_work/earth_work.routes"));
const feeder_pillar_routes_1 = __importDefault(require("./routes/feeder_pillar/feeder_pillar.routes"));
const flexible_post_routes_1 = __importDefault(require("./routes/flexible_post/flexible_post.routes"));
const gtmix_routes_1 = __importDefault(require("./routes/gtmix/gtmix.routes"));
const sempadan_taman_routes_1 = __importDefault(require("./routes/sempadan_taman/sempadan_taman.routes"));
const gtnh_semasa_routes_1 = __importDefault(require("./routes/gtnh_semasa/gtnh_semasa.routes"));
const jalan_routes_1 = __importDefault(require("./routes/jalan/jalan.routes"));
const jalan_kejuruteraan_routes_1 = __importDefault(require("./routes/jalan_kejuruteraan/jalan_kejuruteraan.routes"));
const komited_km_routes_1 = __importDefault(require("./routes/komited_km/komited_km.routes"));
const location_map_aset_routes_1 = __importDefault(require("./routes/location_map_aset/location_map_aset.routes"));
const location_map_aset_item_routes_1 = __importDefault(require("./routes/location_map_aset_item/location_map_aset_item.routes"));
const lokasi_banjir_routes_1 = __importDefault(require("./routes/lokasi_banjir/lokasi_banjir.routes"));
const ndcdb20_routes_1 = __importDefault(require("./routes/ndcdb20/ndcdb20.routes"));
const pasar_awam_routes_1 = __importDefault(require("./routes/pasar_awam/pasar_awam.routes"));
const pasar_malam_routes_1 = __importDefault(require("./routes/pasar_malam/pasar_malam.routes"));
const pasar_sari_routes_1 = __importDefault(require("./routes/pasar_sari/pasar_sari.routes"));
const pasar_tani_routes_1 = __importDefault(require("./routes/pasar_tani/pasar_tani.routes"));
const road_hump_routes_1 = __importDefault(require("./routes/road_hump/road_hump.routes"));
const road_marking_linear_routes_1 = __importDefault(require("./routes/road_marking_linear/road_marking_linear.routes"));
const road_marking_point_routes_1 = __importDefault(require("./routes/road_marking_point/road_marking_point.routes"));
const road_median_routes_1 = __importDefault(require("./routes/road_median/road_median.routes"));
const road_shoulder_routes_1 = __importDefault(require("./routes/road_shoulder/road_shoulder.routes"));
const sampah_haram_routes_1 = __importDefault(require("./routes/sampah_haram/sampah_haram.routes"));
const sempadan_daerah_routes_1 = __importDefault(require("./routes/sempadan_daerah/sempadan_daerah.routes"));
const signboard_routes_1 = __importDefault(require("./routes/signboard/signboard.routes"));
const sport_facility_routes_1 = __importDefault(require("./routes/sport_facility/sport_facility.routes"));
const street_lighting_routes_1 = __importDefault(require("./routes/street_lighting/street_lighting.routes"));
const taman_perumahan_routes_1 = __importDefault(require("./routes/taman_perumahan/taman_perumahan.routes"));
const traffic_light_routes_1 = __importDefault(require("./routes/traffic-light/traffic-light.routes"));
const warta_kawasan_lapang_routes_1 = __importDefault(require("./routes/warta_kawasan_lapang/warta_kawasan_lapang.routes"));
const zon_ahli_majlis_routes_1 = __importDefault(require("./routes/zon_ahli_majlis/zon_ahli_majlis.routes"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});
// PostgreSQL database test endpoint
app.get('/api/db/test', async (req, res) => {
    try {
        const result = await (0, database_1.query)('SELECT NOW() as current_time, version() as pg_version');
        res.json({
            success: true,
            message: 'PostgreSQL database connection successful',
            data: result.rows[0],
        });
    }
    catch (error) {
        console.error('PostgreSQL database test error:', error);
        res.status(500).json({
            success: false,
            message: 'PostgreSQL database connection failed',
            error: error.message,
        });
    }
});
// MySQL database test endpoint
app.get('/api/db/mysql/test', async (req, res) => {
    try {
        const result = await (0, mysql_1.mysqlQuery)('SELECT NOW() as `current_time`, VERSION() as mysql_version');
        res.json({
            success: true,
            message: 'MySQL database connection successful',
            data: Array.isArray(result.rows) && result.rows.length > 0 ? result.rows[0] : result.rows,
        });
    }
    catch (error) {
        console.error('MySQL database test error:', error);
        res.status(500).json({
            success: false,
            message: 'MySQL database connection failed',
            error: error.message,
        });
    }
});
// List all tables endpoint - to help find the correct table name
app.get('/api/db/tables', async (req, res) => {
    try {
        const result = await (0, database_1.query)(`
      SELECT 
        table_schema,
        table_name,
        table_type
      FROM information_schema.tables
      WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
      ORDER BY table_schema, table_name
    `);
        res.json({
            success: true,
            tables: result.rows,
        });
    }
    catch (error) {
        console.error('Error listing tables:', error);
        res.status(500).json({
            success: false,
            message: 'Error listing tables',
            error: error.message,
        });
    }
});
// API Routes - Read-only endpoints
// Each table has its own route folder
app.use('/api/blok_perancangan', blok_perancangan_routes_1.default);
app.use('/api/bridge', bridge_routes_1.default);
app.use('/api/cctv', cctv_routes_1.default);
app.use('/api/charting_km', charting_km_routes_1.default);
app.use('/api/constructed_slope', constructed_slope_routes_1.default);
app.use('/api/drainage', drainage_routes_1.default);
app.use('/api/earth_work', earth_work_routes_1.default);
app.use('/api/earthwork', earth_work_routes_1.default); // Alias for earth_work
app.use('/api/feeder_pillar', feeder_pillar_routes_1.default);
app.use('/api/flexible_post', flexible_post_routes_1.default);
app.use('/api/gtmix', gtmix_routes_1.default);
app.use('/api/sempadan_taman', sempadan_taman_routes_1.default);
app.use('/api/gtnh_semasa', gtnh_semasa_routes_1.default);
app.use('/api/jalan', jalan_routes_1.default);
app.use('/api/jalan_kejuruteraan', jalan_kejuruteraan_routes_1.default);
app.use('/api/komited_km', komited_km_routes_1.default);
app.use('/api/location_map_aset', location_map_aset_routes_1.default);
app.use('/api/location_map_aset_item', location_map_aset_item_routes_1.default);
app.use('/api/lokasi_banjir', lokasi_banjir_routes_1.default);
app.use('/api/ndcdb20', ndcdb20_routes_1.default);
app.use('/api/pasar_awam', pasar_awam_routes_1.default);
app.use('/api/pasar_malam', pasar_malam_routes_1.default);
app.use('/api/pasar_sari', pasar_sari_routes_1.default);
app.use('/api/pasar_tani', pasar_tani_routes_1.default);
app.use('/api/road_hump', road_hump_routes_1.default);
app.use('/api/road_marking_linear', road_marking_linear_routes_1.default);
app.use('/api/road_marking_point', road_marking_point_routes_1.default);
app.use('/api/road_median', road_median_routes_1.default);
app.use('/api/road_shoulder', road_shoulder_routes_1.default);
app.use('/api/sampah_haram', sampah_haram_routes_1.default);
app.use('/api/sempadan_daerah', sempadan_daerah_routes_1.default);
app.use('/api/signboard', signboard_routes_1.default);
app.use('/api/sport_facility', sport_facility_routes_1.default);
app.use('/api/street_lighting', street_lighting_routes_1.default);
app.use('/api/taman_perumahan', taman_perumahan_routes_1.default);
app.use('/api/traffic-light', traffic_light_routes_1.default);
app.use('/api/warta_kawasan_lapang', warta_kawasan_lapang_routes_1.default);
app.use('/api/zon_ahli_majlis', zon_ahli_majlis_routes_1.default);
// 404 handler for undefined routes
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.originalUrl,
    });
});
// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`\n📡 Available API Endpoints:`);
    console.log(`   GET  /health`);
    console.log(`   GET  /api/db/test`);
    console.log(`   GET  /api/db/tables`);
    console.log(`   GET  /api/blok_perancangan`);
    console.log(`   GET  /api/blok_perancangan/:id`);
    console.log(`   GET  /api/blok_perancangan/structure`);
    console.log(`   GET  /api/blok_perancangan/search`);
    console.log(`   GET  /api/bridge`);
    console.log(`   GET  /api/bridge/:id`);
    console.log(`   GET  /api/bridge/structure`);
    console.log(`   GET  /api/bridge/search`);
    console.log(`   GET  /api/cctv`);
    console.log(`   GET  /api/cctv/:id`);
    console.log(`   GET  /api/cctv/structure`);
    console.log(`   GET  /api/cctv/search`);
    console.log(`   GET  /api/charting_km`);
    console.log(`   GET  /api/charting_km/:id`);
    console.log(`   GET  /api/charting_km/structure`);
    console.log(`   GET  /api/charting_km/search`);
    console.log(`   GET  /api/constructed_slope`);
    console.log(`   GET  /api/constructed_slope/:id`);
    console.log(`   GET  /api/constructed_slope/structure`);
    console.log(`   GET  /api/constructed_slope/search`);
    console.log(`   GET  /api/drainage`);
    console.log(`   GET  /api/drainage/:id`);
    console.log(`   GET  /api/drainage/structure`);
    console.log(`   GET  /api/drainage/search`);
    console.log(`   GET  /api/earth_work`);
    console.log(`   GET  /api/earth_work/:id`);
    console.log(`   GET  /api/earth_work/structure`);
    console.log(`   GET  /api/earth_work/search`);
    console.log(`   GET  /api/earthwork (alias)`);
    console.log(`   GET  /api/earthwork/:id (alias)`);
    console.log(`   GET  /api/earthwork/structure (alias)`);
    console.log(`   GET  /api/earthwork/search (alias)`);
    console.log(`   GET  /api/feeder_pillar`);
    console.log(`   GET  /api/feeder_pillar/:id`);
    console.log(`   GET  /api/feeder_pillar/structure`);
    console.log(`   GET  /api/feeder_pillar/search`);
    console.log(`   GET  /api/flexible_post`);
    console.log(`   GET  /api/flexible_post/:id`);
    console.log(`   GET  /api/flexible_post/structure`);
    console.log(`   GET  /api/flexible_post/search`);
    console.log(`   GET  /api/gtmix`);
    console.log(`   GET  /api/gtmix/:id`);
    console.log(`   GET  /api/gtmix/structure`);
    console.log(`   GET  /api/gtmix/search`);
    console.log(`   GET  /api/sempadan_taman`);
    console.log(`   GET  /api/sempadan_taman/:id`);
    console.log(`   GET  /api/sempadan_taman/structure`);
    console.log(`   GET  /api/sempadan_taman/search`);
    console.log(`   GET  /api/gtnh_semasa`);
    console.log(`   GET  /api/gtnh_semasa/:id`);
    console.log(`   GET  /api/gtnh_semasa/structure`);
    console.log(`   GET  /api/gtnh_semasa/search`);
    console.log(`   GET  /api/jalan`);
    console.log(`   GET  /api/jalan/:id`);
    console.log(`   GET  /api/jalan/structure`);
    console.log(`   GET  /api/jalan/search`);
    console.log(`   GET  /api/jalan_kejuruteraan`);
    console.log(`   GET  /api/jalan_kejuruteraan/:id`);
    console.log(`   GET  /api/jalan_kejuruteraan/structure`);
    console.log(`   GET  /api/jalan_kejuruteraan/search`);
    console.log(`   GET  /api/komited_km`);
    console.log(`   GET  /api/komited_km/:id`);
    console.log(`   GET  /api/komited_km/structure`);
    console.log(`   GET  /api/komited_km/search`);
    console.log(`   GET  /api/location_map_aset`);
    console.log(`   GET  /api/location_map_aset/:id`);
    console.log(`   GET  /api/location_map_aset/structure`);
    console.log(`   GET  /api/location_map_aset/search`);
    console.log(`   GET  /api/location_map_aset_item`);
    console.log(`   GET  /api/location_map_aset_item/:id`);
    console.log(`   GET  /api/location_map_aset_item/structure`);
    console.log(`   GET  /api/location_map_aset_item/search`);
    console.log(`   GET  /api/lokasi_banjir`);
    console.log(`   GET  /api/lokasi_banjir/:id`);
    console.log(`   GET  /api/lokasi_banjir/structure`);
    console.log(`   GET  /api/lokasi_banjir/search`);
    console.log(`   GET  /api/ndcdb20`);
    console.log(`   GET  /api/ndcdb20/:id`);
    console.log(`   GET  /api/ndcdb20/structure`);
    console.log(`   GET  /api/ndcdb20/search`);
    console.log(`   GET  /api/pasar_awam`);
    console.log(`   GET  /api/pasar_awam/:id`);
    console.log(`   GET  /api/pasar_awam/structure`);
    console.log(`   GET  /api/pasar_awam/search`);
    console.log(`   GET  /api/pasar_malam`);
    console.log(`   GET  /api/pasar_malam/:id`);
    console.log(`   GET  /api/pasar_malam/structure`);
    console.log(`   GET  /api/pasar_malam/search`);
    console.log(`   GET  /api/pasar_sari`);
    console.log(`   GET  /api/pasar_sari/:id`);
    console.log(`   GET  /api/pasar_sari/structure`);
    console.log(`   GET  /api/pasar_sari/search`);
    console.log(`   GET  /api/pasar_tani`);
    console.log(`   GET  /api/pasar_tani/:id`);
    console.log(`   GET  /api/pasar_tani/structure`);
    console.log(`   GET  /api/pasar_tani/search`);
    console.log(`   GET  /api/road_hump`);
    console.log(`   GET  /api/road_hump/:id`);
    console.log(`   GET  /api/road_hump/structure`);
    console.log(`   GET  /api/road_hump/search`);
    console.log(`   GET  /api/road_marking_linear`);
    console.log(`   GET  /api/road_marking_linear/:id`);
    console.log(`   GET  /api/road_marking_linear/structure`);
    console.log(`   GET  /api/road_marking_linear/search`);
    console.log(`   GET  /api/road_marking_point`);
    console.log(`   GET  /api/road_marking_point/:id`);
    console.log(`   GET  /api/road_marking_point/structure`);
    console.log(`   GET  /api/road_marking_point/search`);
    console.log(`   GET  /api/road_median`);
    console.log(`   GET  /api/road_median/:id`);
    console.log(`   GET  /api/road_median/structure`);
    console.log(`   GET  /api/road_median/search`);
    console.log(`   GET  /api/road_shoulder`);
    console.log(`   GET  /api/road_shoulder/:id`);
    console.log(`   GET  /api/road_shoulder/structure`);
    console.log(`   GET  /api/road_shoulder/search`);
    console.log(`   GET  /api/sampah_haram`);
    console.log(`   GET  /api/sampah_haram/:id`);
    console.log(`   GET  /api/sampah_haram/structure`);
    console.log(`   GET  /api/sampah_haram/search`);
    console.log(`   GET  /api/sempadan_daerah`);
    console.log(`   GET  /api/sempadan_daerah/:id`);
    console.log(`   GET  /api/sempadan_daerah/structure`);
    console.log(`   GET  /api/sempadan_daerah/search`);
    console.log(`   GET  /api/signboard`);
    console.log(`   GET  /api/signboard/:id`);
    console.log(`   GET  /api/signboard/structure`);
    console.log(`   GET  /api/signboard/search`);
    console.log(`   GET  /api/sport_facility`);
    console.log(`   GET  /api/sport_facility/:id`);
    console.log(`   GET  /api/sport_facility/structure`);
    console.log(`   GET  /api/sport_facility/search`);
    console.log(`   GET  /api/street_lighting`);
    console.log(`   GET  /api/street_lighting/:id`);
    console.log(`   GET  /api/street_lighting/structure`);
    console.log(`   GET  /api/street_lighting/search`);
    console.log(`   GET  /api/taman_perumahan`);
    console.log(`   GET  /api/taman_perumahan/:id`);
    console.log(`   GET  /api/taman_perumahan/structure`);
    console.log(`   GET  /api/taman_perumahan/search`);
    console.log(`   GET  /api/traffic-light`);
    console.log(`   GET  /api/traffic-light/:id`);
    console.log(`   GET  /api/traffic-light/structure`);
    console.log(`   GET  /api/traffic-light/search`);
    console.log(`   GET  /api/warta_kawasan_lapang`);
    console.log(`   GET  /api/warta_kawasan_lapang/:id`);
    console.log(`   GET  /api/warta_kawasan_lapang/structure`);
    console.log(`   GET  /api/warta_kawasan_lapang/search`);
    console.log(`   GET  /api/zon_ahli_majlis`);
    console.log(`   GET  /api/zon_ahli_majlis/:id`);
    console.log(`   GET  /api/zon_ahli_majlis/structure`);
    console.log(`   GET  /api/zon_ahli_majlis/search`);
});
