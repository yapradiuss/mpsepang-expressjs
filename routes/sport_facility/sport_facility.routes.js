"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const sport_facility_controller_1 = require("../../controllers/sport_facility.controller");
const router = express_1.default.Router();
router.get('/', sport_facility_controller_1.getAllSportFacility);
router.get('/:id', sport_facility_controller_1.getSportFacilityById);
router.get('/structure', sport_facility_controller_1.getSportFacilityStructure);
router.get('/search', sport_facility_controller_1.searchSportFacility);
exports.default = router;
