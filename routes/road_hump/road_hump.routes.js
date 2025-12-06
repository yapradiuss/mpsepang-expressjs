"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const road_hump_controller_1 = require("../../controllers/road_hump.controller");
const router = express_1.default.Router();
router.get('/', road_hump_controller_1.getAllRoadHump);
router.get('/:id', road_hump_controller_1.getRoadHumpById);
router.get('/structure', road_hump_controller_1.getRoadHumpStructure);
router.get('/search', road_hump_controller_1.searchRoadHump);
exports.default = router;
