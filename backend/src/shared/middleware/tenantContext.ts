import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { Role } from '@prisma/client';

/**
 * Tenant Context Middleware
 * Automatically scopes operations to the user's organization
 * 
 * SUPER_ADMIN: Can optionally specify organizationId to access any tenant
 * ORG_ADMIN/EMPLOYEE: Always scoped to their organization
 */
export const tenantContext = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
        return next();
    }

    // SUPER_ADMIN can optionally access any organization
    if (req.user.role === Role.SUPER_ADMIN) {
        // Check query params or body for target organizationId
        const targetOrgId = req.query.organizationId as string || req.body.organizationId;
        req.organizationId = targetOrgId || req.user.organizationId;
    } else {
        // ORG_ADMIN and EMPLOYEE are always scoped to their organization
        req.organizationId = req.user.organizationId;
    }

    next();
};
