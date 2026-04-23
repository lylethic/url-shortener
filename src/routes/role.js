import express from 'express';
import roleController from '../controllers/roleController.js';
import { requireAuth, requireRoleName } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', requireAuth, roleController.getAllRole);
router.get('/:id', requireAuth, roleController.getRoleById);
router.post(
  '/',
  requireAuth,
  requireRoleName('admin'),
  roleController.createRole,
);
router.patch(
  '/:id',
  requireAuth,
  requireRoleName('admin'),
  roleController.updateRole,
);
router.delete(
  '/:id',
  requireAuth,
  requireRoleName('admin'),
  roleController.deleteRole,
);

export default router;
