import { Response, NextFunction } from 'express';
import * as invitationsService from './invitations.service';
import { AuthRequest } from '../../shared/middleware';
import { Role, InviteStatus } from '@prisma/client';

/**
 * Create a new invitation
 * POST /api/v1/organizations/current/invitations
 */
export const create = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { email, role } = req.body;
        const organizationId = req.organizationId!;
        const invitedById = req.user!.userId;

        const invitation = await invitationsService.create(
            email,
            organizationId,
            invitedById,
            role || Role.EMPLOYEE
        );

        res.status(201).json({
            status: 'success',
            data: invitation,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all invitations for the organization
 * GET /api/v1/organizations/current/invitations
 */
export const getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const organizationId = req.organizationId!;
        const { status } = req.query;

        const invitations = await invitationsService.getAll(
            organizationId,
            status as 'PENDING' | 'ACCEPTED' | 'EXPIRED' | undefined
        );

        res.status(200).json({
            status: 'success',
            data: invitations,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get invitation by token (public endpoint)
 * GET /api/v1/invitations/:token
 */
export const getByToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { token } = req.params;
        const invitation = await invitationsService.getByToken(token);

        res.status(200).json({
            status: 'success',
            data: invitation,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Resend invitation
 * POST /api/v1/organizations/current/invitations/:id/resend
 */
export const resend = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizationId = req.organizationId!;

        const invitation = await invitationsService.resend(id, organizationId);

        res.status(200).json({
            status: 'success',
            data: invitation,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Cancel invitation
 * DELETE /api/v1/organizations/current/invitations/:id
 */
export const cancel = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizationId = req.organizationId!;

        const result = await invitationsService.cancel(id, organizationId);

        res.status(200).json({
            status: 'success',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};
