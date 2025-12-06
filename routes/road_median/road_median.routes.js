"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const road_median_controller_1 = require("../../controllers/road_median.controller");
const router = express_1.default.Router();
router.get('/', road_median_controller_1.getAllRoadMedian);
router.get('/:id', road_median_controller_1.getRoadMedianById);
router.get('/structure', road_median_controller_1.getRoadMedianStructure);
router.get('/search', road_median_controller_1.searchRoadMedian);
exports.default = router;
