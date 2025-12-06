"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const sempadan_daerah_controller_1 = require("../../controllers/sempadan_daerah.controller");
const router = express_1.default.Router();
router.get('/', sempadan_daerah_controller_1.getAllSempadanDaerah);
router.get('/:id', sempadan_daerah_controller_1.getSempadanDaerahById);
router.get('/structure', sempadan_daerah_controller_1.getSempadanDaerahStructure);
router.get('/search', sempadan_daerah_controller_1.searchSempadanDaerah);
exports.default = router;
