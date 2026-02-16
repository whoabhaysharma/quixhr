import { prisma } from '../../utils/prisma';
import { AppError } from '../../utils/appError';
import { Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../../config';
import crypto from 'crypto';
import * as emailService from '../../services/email.service';

/**
 * Generate 6-digit OTP
 */
const generateOTP = (): string => {
    return crypto.randomInt(100000, 999999).toString();
};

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

    // Generate 6-digit OTP
    const emailVerificationToken = generateOTP();
    const emailVerificationExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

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

    return {
        user: result.user,
        organization: result.organization,
        message: 'Registration successful. Please check your email for the OTP to verify your account.',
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

    // OTP generation is not needed for invitation flow as it is auto-verified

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
                emailVerificationToken: null,
                emailVerificationExpires: null,
                emailVerified: true, // Auto-verify since they used a valid invite token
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

        // Send welcome email instead of verification email
        try {
            await emailService.sendWelcomeEmail(user.email, user.name);
        } catch (error) {
            console.error('Failed to send welcome email:', error);
        }

        return { user, organization: invitation.organization };
    });

    return {
        user: result.user,
        organization: result.organization,
        message: 'Registration successful. Your account has been verified.',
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
        throw new AppError('Email not verified. Please check your email for verification OTP.', 403);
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
 * Verify email address with OTP
 */
export const verifyEmail = async (email: string, otp: string) => {
    // Find user by email
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    if (user.emailVerified) {
        throw new AppError('Email already verified', 400);
    }

    // Check OTP and expiration
    if (user.emailVerificationToken !== otp || !user.emailVerificationExpires || user.emailVerificationExpires < new Date()) {
        throw new AppError('Invalid or expired OTP', 400);
    }

    // Update user as verified and clear OTP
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

    return {
        message: 'Email verified successfully. Please login with your credentials.',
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

    // Generate new OTP
    const emailVerificationToken = generateOTP();
    const emailVerificationExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await prisma.user.update({
        where: { id: user.id },
        data: {
            emailVerificationToken,
            emailVerificationExpires,
        },
    });

    // Send email
    await emailService.sendVerificationEmail(user.email, emailVerificationToken);

    return { message: 'Verification OTP sent' };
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
