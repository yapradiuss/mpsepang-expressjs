"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const signboard_controller_1 = require("../../controllers/signboard.controller");
const router = express_1.default.Router();
router.get('/', signboard_controller_1.getAllSignboard);
router.get('/:id', signboard_controller_1.getSignboardById);
router.get('/structure', signboard_controller_1.getSignboardStructure);
router.get('/search', signboard_controller_1.searchSignboard);
exports.default = router;
