import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query } from './config/database';
import { mysqlQuery } from './config/mysql';

// Import routes
import blokPerancanganRoutes from './routes/blok_perancangan/blok_perancangan.routes';
import bridgeRoutes from './routes/bridge/bridge.routes';
import camonoffRoutes from './routes/camonoff/camonoff.routes';
import cctvRoutes from './routes/cctv/cctv.routes';
import cctvSnapshotRoutes from './routes/cctv-snapshot/cctv-snapshot.routes';
import chartingKmRoutes from './routes/charting_km/charting_km.routes';
import constructedSlopeRoutes from './routes/constructed_slope/constructed_slope.routes';
import drainageRoutes from './routes/drainage/drainage.routes';
import earthWorkRoutes from './routes/earth_work/earth_work.routes';
import ekompaunMpspRoutes from './routes/ekompaun_mpsp/ekompaun_mpsp.routes';
import feederPillarRoutes from './routes/feeder_pillar/feeder_pillar.routes';
import flexiblePostRoutes from './routes/flexible_post/flexible_post.routes';
import gtmixRoutes from './routes/gtmix/gtmix.routes';
import sempadanTamanRoutes from './routes/sempadan_taman/sempadan_taman.routes';
import gtnhSemasaRoutes from './routes/gtnh_semasa/gtnh_semasa.routes';
import jalanRoutes from './routes/jalan/jalan.routes';
import jalanKejuruteraanRoutes from './routes/jalan_kejuruteraan/jalan_kejuruteraan.routes';
import komitedKmRoutes from './routes/komited_km/komited_km.routes';
import locationMapAsetRoutes from './routes/location_map_aset/location_map_aset.routes';
import loranetRoutes from './routes/loranet/loranet.routes';
import maklumatAkaunRoutes from './routes/maklumat_akaun/maklumat_akaun.routes';
import locationMapAsetItemRoutes from './routes/location_map_aset_item/location_map_aset_item.routes';
import lokasiBanjirRoutes from './routes/lokasi_banjir/lokasi_banjir.routes';
import modbusRoutes from './routes/modbus/modbus.routes';
import ndcdb20Routes from './routes/ndcdb20/ndcdb20.routes';
import ndcdb23Routes from './routes/ndcdb23/ndcdb23.routes';
import pasarAwamRoutes from './routes/pasar_awam/pasar_awam.routes';
import pasarMalamRoutes from './routes/pasar_malam/pasar_malam.routes';
import pasarSariRoutes from './routes/pasar_sari/pasar_sari.routes';
import pasarTaniRoutes from './routes/pasar_tani/pasar_tani.routes';
import roadHumpRoutes from './routes/road_hump/road_hump.routes';
import roadMarkingLinearRoutes from './routes/road_marking_linear/road_marking_linear.routes';
import roadMarkingPointRoutes from './routes/road_marking_point/road_marking_point.routes';
import roadMedianRoutes from './routes/road_median/road_median.routes';
import roadShoulderRoutes from './routes/road_shoulder/road_shoulder.routes';
import sampahHaramRoutes from './routes/sampah_haram/sampah_haram.routes';
import sempadanDaerahRoutes from './routes/sempadan_daerah/sempadan_daerah.routes';
import signboardRoutes from './routes/signboard/signboard.routes';
import sportFacilityRoutes from './routes/sport_facility/sport_facility.routes';
import streetLightingRoutes from './routes/street_lighting/street_lighting.routes';
import tamanPerumahanRoutes from './routes/taman_perumahan/taman_perumahan.routes';
import trafficLightRoutes from './routes/traffic-light/traffic-light.routes';
import wartaKawasanLapangRoutes from './routes/warta_kawasan_lapang/warta_kawasan_lapang.routes';
import zonAhliMajlisRoutes from './routes/zon_ahli_majlis/zon_ahli_majlis.routes';
import auditTrailRoutes from './routes/audit-trail/audit-trail.routes';
import userManagementRoutes from './routes/user-management/user-management.routes';
import authRoutes from './routes/auth/auth.routes';
import newsTickerRoutes from './routes/news-ticker/news-ticker.routes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// PostgreSQL database test endpoint
app.get('/api/db/test', async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT NOW() as current_time, version() as pg_version');
    res.json({
      success: true,
      message: 'PostgreSQL database connection successful',
      data: result.rows[0],
    });
  } catch (error: any) {
    console.error('PostgreSQL database test error:', error);
    res.status(500).json({
      success: false,
      message: 'PostgreSQL database connection failed',
      error: error.message,
    });
  }
});

// MySQL database test endpoint
app.get('/api/db/mysql/test', async (req: Request, res: Response) => {
  try {
    const result = await mysqlQuery('SELECT NOW() as `current_time`, VERSION() as mysql_version');
    res.json({
      success: true,
      message: 'MySQL database connection successful',
      data: Array.isArray(result.rows) && result.rows.length > 0 ? result.rows[0] : result.rows,
    });
  } catch (error: any) {
    console.error('MySQL database test error:', error);
    res.status(500).json({
      success: false,
      message: 'MySQL database connection failed',
      error: error.message,
    });
  }
});

// List all tables endpoint - to help find the correct table name
app.get('/api/db/tables', async (req: Request, res: Response) => {
  try {
    const result = await query(`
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
  } catch (error: any) {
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
app.use('/api/blok_perancangan', blokPerancanganRoutes);
app.use('/api/bridge', bridgeRoutes);
app.use('/api/camonoff', camonoffRoutes);
app.use('/api/cctv', cctvRoutes);
app.use('/api/cctv-snapshot', cctvSnapshotRoutes);
app.use('/api/charting_km', chartingKmRoutes);
app.use('/api/constructed_slope', constructedSlopeRoutes);
app.use('/api/drainage', drainageRoutes);
app.use('/api/earth_work', earthWorkRoutes);
app.use('/api/earthwork', earthWorkRoutes); // Alias for earth_work
app.use('/api/ekompaun_mpsp', ekompaunMpspRoutes);
app.use('/api/feeder_pillar', feederPillarRoutes);
app.use('/api/flexible_post', flexiblePostRoutes);
app.use('/api/gtmix', gtmixRoutes);
app.use('/api/sempadan_taman', sempadanTamanRoutes);
app.use('/api/gtnh_semasa', gtnhSemasaRoutes);
app.use('/api/jalan', jalanRoutes);
app.use('/api/jalan_kejuruteraan', jalanKejuruteraanRoutes);
app.use('/api/komited_km', komitedKmRoutes);
app.use('/api/location_map_aset', locationMapAsetRoutes);
app.use('/api/location_map_aset_item', locationMapAsetItemRoutes);
app.use('/api/lokasi_banjir', lokasiBanjirRoutes);
app.use('/api/loranet', loranetRoutes);
app.use('/api/maklumat_akaun', maklumatAkaunRoutes);
app.use('/api/modbus', modbusRoutes);
app.use('/api/ndcdb20', ndcdb20Routes);
app.use('/api/ndcdb23', ndcdb23Routes);
app.use('/api/pasar_awam', pasarAwamRoutes);
app.use('/api/pasar_malam', pasarMalamRoutes);
app.use('/api/pasar_sari', pasarSariRoutes);
app.use('/api/pasar_tani', pasarTaniRoutes);
app.use('/api/road_hump', roadHumpRoutes);
app.use('/api/road_marking_linear', roadMarkingLinearRoutes);
app.use('/api/road_marking_point', roadMarkingPointRoutes);
app.use('/api/road_median', roadMedianRoutes);
app.use('/api/road_shoulder', roadShoulderRoutes);
app.use('/api/sampah_haram', sampahHaramRoutes);
app.use('/api/sempadan_daerah', sempadanDaerahRoutes);
app.use('/api/signboard', signboardRoutes);
app.use('/api/sport_facility', sportFacilityRoutes);
app.use('/api/street_lighting', streetLightingRoutes);
app.use('/api/taman_perumahan', tamanPerumahanRoutes);
app.use('/api/traffic-light', trafficLightRoutes);
app.use('/api/warta_kawasan_lapang', wartaKawasanLapangRoutes);
app.use('/api/zon_ahli_majlis', zonAhliMajlisRoutes);
app.use('/api/audit-trail', auditTrailRoutes);
app.use('/api/user-management', userManagementRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/news-ticker', newsTickerRoutes);

// 404 handler for undefined routes
app.use('*', (req: Request, res: Response) => {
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
  console.log(`   GET  /api/camonoff`);
  console.log(`   GET  /api/camonoff/device/:hid`);
  console.log(`   GET  /api/camonoff/device/:hid/full`);
  console.log(`   GET  /api/cctv`);
  console.log(`   GET  /api/cctv/:id`);
  console.log(`   GET  /api/cctv/structure`);
  console.log(`   GET  /api/cctv/search`);
  console.log(`   GET  /api/cctv-snapshot/:deviceId`);
  console.log(`   POST /api/cctv-snapshot`);
  console.log(`   POST /api/cctv-snapshot/batch`);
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
  console.log(`   GET  /api/ekompaun_mpsp`);
  console.log(`   GET  /api/ekompaun_mpsp/:id`);
  console.log(`   GET  /api/ekompaun_mpsp/structure`);
  console.log(`   GET  /api/ekompaun_mpsp/search`);
  console.log(`   GET  /api/ekompaun_mpsp/year/:year`);
  console.log(`   GET  /api/ekompaun_mpsp/jenis-kompaun`);
  console.log(`   GET  /api/ekompaun_mpsp/jenis-kompaun/year/:year`);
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
  console.log(`   GET  /api/loranet/streetlight`);
  console.log(`   GET  /api/loranet/streetlight/:deviceId`);
  console.log(`   GET  /api/loranet/streetlight/status/:status`);
  console.log(`   POST /api/loranet/streetlight/cache/clear`);
  console.log(`   GET  /api/maklumat_akaun`);
  console.log(`   GET  /api/maklumat_akaun/:id`);
  console.log(`   GET  /api/maklumat_akaun/structure`);
  console.log(`   GET  /api/maklumat_akaun/search`);
  console.log(`   GET  /api/modbus/device/:devId`);
  console.log(`   GET  /api/modbus/device/:devId/temperature`);
  console.log(`   GET  /api/modbus/device/:devId/humidity`);
  console.log(`   POST /api/modbus/cache/clear`);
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
  console.log(`   POST /api/audit-trail`);
  console.log(`   GET  /api/audit-trail`);
  console.log(`   GET  /api/audit-trail/stats`);
  console.log(`   GET  /api/audit-trail/:id`);
  console.log(`   GET  /api/user-management/pages`);
  console.log(`   GET  /api/user-management/users`);
  console.log(`   GET  /api/user-management/users/:id`);
  console.log(`   POST /api/user-management/users`);
  console.log(`   PUT  /api/user-management/users/:id`);
  console.log(`   DELETE /api/user-management/users/:id`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/auth/me`);
  console.log(`   POST /api/auth/logout`);
  console.log(`   GET  /api/news-ticker`);
  console.log(`   GET  /api/news-ticker/active`);
  console.log(`   GET  /api/news-ticker/:id`);
  console.log(`   POST /api/news-ticker`);
  console.log(`   PUT  /api/news-ticker/:id`);
  console.log(`   DELETE /api/news-ticker/:id`);
});

