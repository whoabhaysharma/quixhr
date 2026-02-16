import { prisma } from '../../utils/prisma';
import { AppError } from '../../utils/appError';
import { Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../../config';
import crypto from 'crypto';
import * as emailService from '../../services/email.service';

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

    // Generate random verification token
    const emailVerificationToken = crypto.randomBytes(32).toString('hex');
    const emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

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
                emailVerificationToken,
                emailVerificationExpires,
                emailVerified: false,
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                organizationId: true,
                emailVerified: true,
            },
        });

        return { user, organization };
    });

    // Send verification email
    try {
        await emailService.sendVerificationEmail(result.user.email, emailVerificationToken);
    } catch (error) {
        console.error('Failed to send verification email:', error);
        // We don't want to fail registration if email sending fails, but we should log it
    }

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

    // Generate random verification token
    const emailVerificationToken = crypto.randomBytes(32).toString('hex');
    const emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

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
                emailVerificationToken,
                emailVerificationExpires,
                emailVerified: false,
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                organizationId: true,
                emailVerified: true,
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

    // Send verification email
    try {
        await emailService.sendVerificationEmail(result.user.email, emailVerificationToken);
    } catch (error) {
        console.error('Failed to send verification email:', error);
    }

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

    // Check if email is verified
    if (!user.emailVerified) {
        throw new AppError('Email not verified. Please check your email for verification link.', 403);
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
            emailVerified: user.emailVerified,
        },
        token,
    };
};

/**
 * Verify email address with token
 */
export const verifyEmail = async (token: string) => {
    // Find user with matching valid token
    const user = await prisma.user.findFirst({
        where: {
            emailVerificationToken: token,
            emailVerificationExpires: {
                gt: new Date(),
            },
        },
    });

    if (!user) {
        throw new AppError('Invalid or expired verification token', 400);
    }

    // Update user as verified and clear token
    const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: {
            emailVerified: true,
            emailVerificationToken: null,
            emailVerificationExpires: null,
        },
    });

    // Send welcome email
    try {
        await emailService.sendWelcomeEmail(user.email, user.name);
    } catch (error) {
        console.error('Failed to send welcome email:', error);
    }

    // Generate token for auto-login
    const jwtToken = generateToken(updatedUser);

    return {
        message: 'Email verified successfully',
        token: jwtToken,
        user: {
            id: updatedUser.id,
            email: updatedUser.email,
            name: updatedUser.name,
            role: updatedUser.role,
            emailVerified: updatedUser.emailVerified,
        }
    };
};

/**
 * Resend verification email
 */
export const resendVerificationEmail = async (email: string) => {
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    if (user.emailVerified) {
        throw new AppError('Email already verified', 400);
    }

    // Generate new token
    const emailVerificationToken = crypto.randomBytes(32).toString('hex');
    const emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await prisma.user.update({
        where: { id: user.id },
        data: {
            emailVerificationToken,
            emailVerificationExpires,
        },
    });

    // Send email
    await emailService.sendVerificationEmail(user.email, emailVerificationToken);

    return { message: 'Verification email sent' };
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
