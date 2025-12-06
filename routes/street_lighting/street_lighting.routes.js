"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const street_lighting_controller_1 = require("../../controllers/street_lighting.controller");
const router = express_1.default.Router();
router.get('/', street_lighting_controller_1.getAllStreetLighting);
router.get('/:id', street_lighting_controller_1.getStreetLightingById);
router.get('/structure', street_lighting_controller_1.getStreetLightingStructure);
router.get('/search', street_lighting_controller_1.searchStreetLighting);
exports.default = router;
