"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const road_marking_point_controller_1 = require("../../controllers/road_marking_point.controller");
const router = express_1.default.Router();
router.get('/', road_marking_point_controller_1.getAllRoadMarkingPoint);
router.get('/:id', road_marking_point_controller_1.getRoadMarkingPointById);
router.get('/structure', road_marking_point_controller_1.getRoadMarkingPointStructure);
router.get('/search', road_marking_point_controller_1.searchRoadMarkingPoint);
exports.default = router;
