import { Router } from 'express';
import * as leavesController from './leaves.controller';
import { authenticate, authorize, tenantContext } from '../../shared/middleware';
import { Role } from '@prisma/client';

const router = Router();

// All routes require authentication and tenant context
router.use(authenticate);
router.use(tenantContext);

// Employees can create and view their own leave requests
router.post('/', leavesController.create);
router.get('/', leavesController.getAll);
router.get('/:id', leavesController.getById);

// Only admins can approve/reject
router.put('/:id/approve', authorize(Role.ORG_ADMIN, Role.SUPER_ADMIN), leavesController.approve);
router.put('/:id/reject', authorize(Role.ORG_ADMIN, Role.SUPER_ADMIN), leavesController.reject);

// Users can delete their own requests
router.delete('/:id', leavesController.deleteLeaveRequest);

export const leavesRoutes = router;
