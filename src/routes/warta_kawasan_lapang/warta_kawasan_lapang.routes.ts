import express from 'express';
import {
  getAllWartaKawasanLapang,
  getWartaKawasanLapangById,
  getWartaKawasanLapangStructure,
  searchWartaKawasanLapang,
} from '../../controllers/warta_kawasan_lapang.controller';

const router = express.Router();

router.get('/', getAllWartaKawasanLapang);
router.get('/:id', getWartaKawasanLapangById);
router.get('/structure', getWartaKawasanLapangStructure);
router.get('/search', searchWartaKawasanLapang);

export default router;

