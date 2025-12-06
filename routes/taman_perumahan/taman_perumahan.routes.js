"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const taman_perumahan_controller_1 = require("../../controllers/taman_perumahan.controller");
const router = express_1.default.Router();
router.get('/', taman_perumahan_controller_1.getAllTamanPerumahan);
router.get('/:id', taman_perumahan_controller_1.getTamanPerumahanById);
router.get('/structure', taman_perumahan_controller_1.getTamanPerumahanStructure);
router.get('/search', taman_perumahan_controller_1.searchTamanPerumahan);
exports.default = router;
