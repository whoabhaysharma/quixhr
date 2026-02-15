import { Router } from 'express';
import * as usersController from './users.controller';
import { authenticate, authorize, tenantContext } from '../../shared/middleware';
import { Role } from '@prisma/client';

const router = Router();

// All routes require authentication and tenant context
router.use(authenticate);
router.use(tenantContext);

// All users can view (within their org)
router.get('/', usersController.getAll);
router.get('/:id', usersController.getById);

// Only admins can modify
router.put('/:id', authorize(Role.ORG_ADMIN, Role.SUPER_ADMIN), usersController.update);
router.delete('/:id', authorize(Role.ORG_ADMIN, Role.SUPER_ADMIN), usersController.deleteUser);

// Roster management (admin only)
router.put('/:id/roster/default', authorize(Role.ORG_ADMIN, Role.SUPER_ADMIN), usersController.updateDefaultRoster);
router.put('/:id/roster/override', authorize(Role.ORG_ADMIN, Role.SUPER_ADMIN), usersController.updateRosterOverride);
router.get('/:id/roster', usersController.getRosterForDate);

export const usersRoutes = router;
