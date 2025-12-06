"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const sampah_haram_controller_1 = require("../../controllers/sampah_haram.controller");
const router = express_1.default.Router();
router.get('/', sampah_haram_controller_1.getAllSampahHaram);
router.get('/:id', sampah_haram_controller_1.getSampahHaramById);
router.get('/structure', sampah_haram_controller_1.getSampahHaramStructure);
router.get('/search', sampah_haram_controller_1.searchSampahHaram);
exports.default = router;
