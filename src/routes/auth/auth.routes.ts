import { Router } from 'express';
import {
  login,
  getCurrentUser,
  logout,
} from '../../controllers/auth.controller';

const router = Router();

// Login
router.post('/login', login);

// Get current user
router.get('/me', getCurrentUser);

// Logout
router.post('/logout', logout);

export default router;

