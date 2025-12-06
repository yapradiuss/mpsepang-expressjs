import { Router } from 'express';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getPages,
} from '../../controllers/user-management.controller';

const router = Router();

// Get all available pages
router.get('/pages', getPages);

// Get all users
router.get('/users', getUsers);

// Get single user by ID
router.get('/users/:id', getUserById);

// Create new user
router.post('/users', createUser);

// Update user
router.put('/users/:id', updateUser);

// Delete user
router.delete('/users/:id', deleteUser);

export default router;

