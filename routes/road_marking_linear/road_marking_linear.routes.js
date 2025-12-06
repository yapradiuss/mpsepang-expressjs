"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const road_marking_linear_controller_1 = require("../../controllers/road_marking_linear.controller");
const router = express_1.default.Router();
router.get('/', road_marking_linear_controller_1.getAllRoadMarkingLinear);
router.get('/:id', road_marking_linear_controller_1.getRoadMarkingLinearById);
router.get('/structure', road_marking_linear_controller_1.getRoadMarkingLinearStructure);
router.get('/search', road_marking_linear_controller_1.searchRoadMarkingLinear);
exports.default = router;
