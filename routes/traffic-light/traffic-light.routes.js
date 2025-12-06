"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const traffic_light_controller_1 = require("../../controllers/traffic_light.controller");
const router = express_1.default.Router();
router.get('/', traffic_light_controller_1.getAllTrafficLight);
router.get('/:id', traffic_light_controller_1.getTrafficLightById);
router.get('/structure', traffic_light_controller_1.getTrafficLightStructure);
router.get('/search', traffic_light_controller_1.searchTrafficLight);
exports.default = router;
