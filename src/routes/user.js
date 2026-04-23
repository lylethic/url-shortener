import express from 'express';
import userController from '../controllers/userController.js';
import { requireAuth, requireRoleName } from '../middlewares/auth.js';

const router = express.Router();

// ======================================================
// 1. SPECIFIC ROUTES (must place previous route that has param /:id)
// ======================================================
router.get('/', userController.getAllUser);
router.get('/by-email', userController.getUserByEmail);
router.get('/usernames', userController.getUsernames);

// ======================================================
// 2. BASIC ROUTE (CRUD)
// ======================================================
router.post(
  '/',
  requireAuth,
  requireRoleName('admin'),
  userController.createUser,
);

router.get('/:id', userController.getUserById);

router.patch('/:id', requireAuth, userController.updateUser);

router.delete('/:id', requireAuth, userController.deleteUser);

export default router;
