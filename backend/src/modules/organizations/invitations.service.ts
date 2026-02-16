import { prisma } from '../../utils/prisma';
import { AppError } from '../../utils/appError';
import { Role } from '@prisma/client';
import * as emailService from '../../services/email.service';

/**
 * Create a new invitation
 * Admin invites a user to join their organization with a specific role
 */
export const create = async (
    email: string,
    organizationId: string,
    invitedById: string,
    role: Role = Role.EMPLOYEE
) => {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        throw new AppError('User with this email already exists', 400);
    }

    // Check if there's already a pending invitation
    const existingInvite = await prisma.invitation.findFirst({
        where: {
            email,
            organizationId,
            status: 'PENDING',
        },
    });

    if (existingInvite) {
        throw new AppError('Pending invitation already exists for this email', 400);
    }

    // Create invitation (expires in 7 days)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = await prisma.invitation.create({
        data: {
            email,
            organizationId,
            invitedById,
            role,
            expiresAt,
        },
        include: {
            organization: {
                select: {
                    id: true,
                    name: true,
                },
            },
            invitedBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
    });

    // Send invitation email
    try {
        await emailService.sendInvitationEmail(email, invitation.token);
    } catch (error) {
        console.error('Failed to send invitation email:', error);
        // We don't throw here to avoid rolling back the invitation creation
        // The admin can resend the invitation if needed
    }

    return invitation;
};

/**
 * Get all invitations for an organization
 */
export const getAll = async (organizationId: string, status?: 'PENDING' | 'ACCEPTED' | 'EXPIRED') => {
    const where: any = { organizationId };
    if (status) {
        where.status = status;
    }

    const invitations = await prisma.invitation.findMany({
        where,
        include: {
            organization: {
                select: {
                    id: true,
                    name: true,
                },
            },
            invitedBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });

    return invitations;
};

/**
 * Get invitation by token (public)
 */
export const getByToken = async (token: string) => {
    const invitation = await prisma.invitation.findUnique({
        where: { token },
        include: {
            organization: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    });

    if (!invitation) {
        throw new AppError('Invitation not found', 404);
    }

    // Check if expired
    if (invitation.expiresAt < new Date()) {
        // Mark as expired
        await prisma.invitation.update({
            where: { id: invitation.id },
            data: { status: 'EXPIRED' },
        });
        throw new AppError('Invitation has expired', 400);
    }

    // Check if already accepted
    if (invitation.status === 'ACCEPTED') {
        throw new AppError('Invitation has already been accepted', 400);
    }

    return invitation;
};

/**
 * Accept invitation (mark as accepted with timestamp)
 */
export const accept = async (token: string) => {
    const invitation = await getByToken(token);

    const updatedInvitation = await prisma.invitation.update({
        where: { id: invitation.id },
        data: {
            status: 'ACCEPTED',
            acceptedAt: new Date(),
        },
    });

    return updatedInvitation;
};

/**
 * Resend invitation (regenerate token and extend expiry)
 */
export const resend = async (id: string, organizationId: string) => {
    const invitation = await prisma.invitation.findFirst({
        where: {
            id,
            organizationId,
        },
    });

    if (!invitation) {
        throw new AppError('Invitation not found', 404);
    }

    if (invitation.status === 'ACCEPTED') {
        throw new AppError('Cannot resend accepted invitation', 400);
    }

    // Extend expiry by 7 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const updatedInvitation = await prisma.invitation.update({
        where: { id },
        data: {
            status: 'PENDING',
            expiresAt,
            // Token is auto-generated, so we don't need to update it
        },
        include: {
            organization: {
                select: {
                    id: true,
                    name: true,
                },
            },
            invitedBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
    });

    // Send invitation email
    try {
        await emailService.sendInvitationEmail(updatedInvitation.email, updatedInvitation.token);
    } catch (error) {
        console.error('Failed to send invitation email:', error);
    }

    return updatedInvitation;
};

/**
 * Cancel/delete invitation
 */
export const cancel = async (id: string, organizationId: string) => {
    const invitation = await prisma.invitation.findFirst({
        where: {
            id,
            organizationId,
        },
    });

    if (!invitation) {
        throw new AppError('Invitation not found', 404);
    }

    if (invitation.status === 'ACCEPTED') {
        throw new AppError('Cannot cancel accepted invitation', 400);
    }

    await prisma.invitation.delete({
        where: { id },
    });

    return { message: 'Invitation cancelled successfully' };
};
