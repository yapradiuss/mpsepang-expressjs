"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const road_shoulder_controller_1 = require("../../controllers/road_shoulder.controller");
const router = express_1.default.Router();
router.get('/', road_shoulder_controller_1.getAllRoadShoulder);
router.get('/:id', road_shoulder_controller_1.getRoadShoulderById);
router.get('/structure', road_shoulder_controller_1.getRoadShoulderStructure);
router.get('/search', road_shoulder_controller_1.searchRoadShoulder);
exports.default = router;
