"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const warta_kawasan_lapang_controller_1 = require("../../controllers/warta_kawasan_lapang.controller");
const router = express_1.default.Router();
router.get('/', warta_kawasan_lapang_controller_1.getAllWartaKawasanLapang);
router.get('/:id', warta_kawasan_lapang_controller_1.getWartaKawasanLapangById);
router.get('/structure', warta_kawasan_lapang_controller_1.getWartaKawasanLapangStructure);
router.get('/search', warta_kawasan_lapang_controller_1.searchWartaKawasanLapang);
exports.default = router;
