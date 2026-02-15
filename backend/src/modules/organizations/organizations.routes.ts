import { Router } from 'express';
import * as organizationsController from './organizations.controller';
import * as invitationsController from './invitations.controller';
import { authenticate, authorize, tenantContext } from '../../shared/middleware';
import { Role } from '@prisma/client';

const router = Router();

// Public route - get invitation by token
router.get('/invitations/:token', invitationsController.getByToken);

// All other routes require authentication
router.use(authenticate);

// Get current organization (tenant-scoped)
router.get('/current', tenantContext, organizationsController.getCurrent);

// Invitation routes (tenant-scoped, org admin only)
router.use('/current/invitations', tenantContext, authorize(Role.ORG_ADMIN));
router.post('/current/invitations', invitationsController.create);
router.get('/current/invitations', invitationsController.getAll);
router.post('/current/invitations/:id/resend', invitationsController.resend);
router.delete('/current/invitations/:id', invitationsController.cancel);

// Organization management (SUPER_ADMIN only)
router.post('/', authorize(Role.SUPER_ADMIN), organizationsController.create);
router.get('/', authorize(Role.SUPER_ADMIN), organizationsController.getAll);
router.get('/:id', authorize(Role.SUPER_ADMIN), organizationsController.getById);
router.put('/:id', authorize(Role.ORG_ADMIN), tenantContext, organizationsController.update);
router.delete('/:id', authorize(Role.SUPER_ADMIN), organizationsController.deleteOrganization);

export const organizationRoutes = router;
