"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const zon_ahli_majlis_controller_1 = require("../../controllers/zon_ahli_majlis.controller");
const router = express_1.default.Router();
router.get('/', zon_ahli_majlis_controller_1.getAllZonAhliMajlis);
router.get('/:id', zon_ahli_majlis_controller_1.getZonAhliMajlisById);
router.get('/structure', zon_ahli_majlis_controller_1.getZonAhliMajlisStructure);
router.get('/search', zon_ahli_majlis_controller_1.searchZonAhliMajlis);
exports.default = router;
