import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../../config';
import { AppError } from '../../utils/appError';
import { Role } from '@prisma/client';

export interface AuthRequest extends Request {
    user?: {
        userId: string;
        email: string;
        role: Role;
        organizationId: string;
    };
    organizationId?: string; // Tenant context
}

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user to request
 */
export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('No token provided', 401);
        }

        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, config.jwt.secret) as {
            userId: string;
            email: string;
            role: Role;
            organizationId: string;
        };

        req.user = decoded;
        next();
    } catch (error) {
        next(new AppError('Invalid token', 401));
    }
};

/**
 * Authorization Middleware
 * Checks if user has one of the allowed roles
 * 
 * Usage:
 * - authorize(Role.ORG_ADMIN) - Only org admins
 * - authorize(Role.SUPER_ADMIN) - Only super admins
 * - authorize(Role.SUPER_ADMIN, Role.ORG_ADMIN) - Both admin types
 */
export const authorize = (...allowedRoles: Role[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError('Unauthorized', 401));
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(new AppError('Forbidden - Insufficient permissions', 403));
        }

        next();
    };
};
