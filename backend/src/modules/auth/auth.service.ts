import { prisma } from '../../utils/prisma';
import { AppError } from '../../utils/appError';
import { Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../../config';

/**
 * Register organization admin (first user)
 * Creates both organization and admin user
 */
export const registerOrganizationAdmin = async (data: {
    email: string;
    name: string;
    password: string;
    organizationName: string;
}) => {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
    });

    if (existingUser) {
        throw new AppError('User already exists', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create organization and admin user in a transaction
    const result = await prisma.$transaction(async (tx) => {
        // Create organization
        const organization = await tx.organization.create({
            data: {
                name: data.organizationName,
            },
        });

        // Create admin user
        const user = await tx.user.create({
            data: {
                email: data.email,
                name: data.name,
                password: hashedPassword,
                organizationId: organization.id,
                role: Role.ORG_ADMIN,
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                organizationId: true,
            },
        });

        return { user, organization };
    });

    // Generate token
    const token = generateToken(result.user);

    return {
        user: result.user,
        organization: result.organization,
        token,
    };
};

/**
 * Register via invite (for employees)
 * User accepts invite and creates their account
 */
export const registerViaInvite = async (data: {
    email: string;
    name: string;
    password: string;
    inviteToken: string;
}) => {
    // Get and validate invitation
    const invitation = await prisma.invitation.findUnique({
        where: { token: data.inviteToken },
        include: {
            organization: true,
        },
    });

    if (!invitation) {
        throw new AppError('Invalid invitation token', 400);
    }

    if (invitation.status !== 'PENDING') {
        throw new AppError('Invitation has already been used or expired', 400);
    }

    if (invitation.expiresAt < new Date()) {
        await prisma.invitation.update({
            where: { id: invitation.id },
            data: { status: 'EXPIRED' },
        });
        throw new AppError('Invitation has expired', 400);
    }

    if (invitation.email !== data.email) {
        throw new AppError('Email does not match invitation', 400);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
    });

    if (existingUser) {
        throw new AppError('User already exists', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user and mark invitation as accepted in a transaction
    const result = await prisma.$transaction(async (tx) => {
        // Create user with role from invitation
        const user = await tx.user.create({
            data: {
                email: data.email,
                name: data.name,
                password: hashedPassword,
                organizationId: invitation.organizationId,
                role: invitation.role, // Use role from invitation
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                organizationId: true,
            },
        });

        // Mark invitation as accepted with timestamp
        await tx.invitation.update({
            where: { id: invitation.id },
            data: {
                status: 'ACCEPTED',
                acceptedAt: new Date(),
            },
        });

        return { user, organization: invitation.organization };
    });

    // Generate token
    const token = generateToken(result.user);

    return {
        user: result.user,
        organization: result.organization,
        token,
    };
};

export const login = async (email: string, password: string) => {
    // Find user
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user || !user.password) {
        throw new AppError('Invalid credentials', 401);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        throw new AppError('Invalid credentials', 401);
    }

    // Generate token
    const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
    });

    return {
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            organizationId: user.organizationId,
        },
        token,
    };
};

const generateToken = (user: {
    id: string;
    email: string;
    role: Role;
    organizationId: string;
}): string => {
    const payload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
    };

    return jwt.sign(payload, config.jwt.secret, {
        expiresIn: config.jwt.expiresIn as any,
    });
};
