import express from 'express';

// Import các router con
import urlRoutes from './url.js';
import roleRoutes from './role.js';
import userRoutes from './user.js';
import authRoutes from './auth.js';
import chatRoutes from './chat.js';

const router = express.Router();

router.use('/url', urlRoutes);
router.use('/roles', roleRoutes);
router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/chat', chatRoutes);

export default router;
