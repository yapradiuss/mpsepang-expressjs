"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const pasar_malam_controller_1 = require("../../controllers/pasar_malam.controller");
const router = express_1.default.Router();
router.get('/', pasar_malam_controller_1.getAllPasarAwam);
router.get('/:id', pasar_malam_controller_1.getPasarAwamById);
router.get('/structure', pasar_malam_controller_1.getPasarAwamStructure);
router.get('/search', pasar_malam_controller_1.searchPasarAwam);
exports.default = router;
