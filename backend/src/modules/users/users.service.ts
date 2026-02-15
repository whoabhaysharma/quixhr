import { prisma } from '../../utils/prisma';
import { AppError } from '../../utils/appError';
import { Role, WorkLocation } from '@prisma/client';

export const getAll = async (organizationId: string) => {
    const users = await prisma.user.findMany({
        where: { organizationId },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            organizationId: true,
            defaultRoster: true,
            rosterData: true,
            organization: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    });

    return users;
};

export const getById = async (id: string, organizationId: string) => {
    const user = await prisma.user.findFirst({
        where: {
            id,
            organizationId, // Tenant scoping
        },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            organizationId: true,
            defaultRoster: true,
            rosterData: true,
            organization: {
                select: {
                    id: true,
                    name: true,
                },
            },
            leaveRequests: {
                orderBy: { createdAt: 'desc' },
            },
        },
    });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    return user;
};

export const update = async (id: string, organizationId: string, data: { name?: string; role?: Role }) => {
    // Verify user belongs to organization
    const existingUser = await prisma.user.findFirst({
        where: { id, organizationId },
    });

    if (!existingUser) {
        throw new AppError('User not found', 404);
    }

    const user = await prisma.user.update({
        where: { id },
        data,
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            organizationId: true,
        },
    });

    return user;
};

export const deleteUser = async (id: string, organizationId: string) => {
    // Verify user belongs to organization
    const existingUser = await prisma.user.findFirst({
        where: { id, organizationId },
    });

    if (!existingUser) {
        throw new AppError('User not found', 404);
    }

    await prisma.user.delete({
        where: { id },
    });

    return { message: 'User deleted successfully' };
};

export const updateDefaultRoster = async (userId: string, organizationId: string, defaultRoster: WorkLocation[]) => {
    if (defaultRoster.length !== 7) {
        throw new AppError('Default roster must have exactly 7 days', 400);
    }

    // Verify user belongs to organization
    const existingUser = await prisma.user.findFirst({
        where: { id: userId, organizationId },
    });

    if (!existingUser) {
        throw new AppError('User not found', 404);
    }

    const user = await prisma.user.update({
        where: { id: userId },
        data: { defaultRoster },
        select: {
            id: true,
            email: true,
            name: true,
            defaultRoster: true,
        },
    });

    return user;
};

export const updateRosterOverride = async (
    userId: string,
    organizationId: string,
    date: string,
    location: WorkLocation | null
) => {
    const user = await prisma.user.findFirst({
        where: { id: userId, organizationId },
    });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    const rosterData = (user.rosterData as Record<string, string>) || {};

    if (location === null) {
        // Remove override
        delete rosterData[date];
    } else {
        // Add/update override
        rosterData[date] = location;
    }

    const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { rosterData },
        select: {
            id: true,
            email: true,
            name: true,
            rosterData: true,
        },
    });

    return updatedUser;
};

export const getRosterForDate = async (userId: string, organizationId: string, date: string) => {
    const user = await prisma.user.findFirst({
        where: { id: userId, organizationId },
        select: {
            defaultRoster: true,
            rosterData: true,
        },
    });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    const rosterData = (user.rosterData as Record<string, string>) || {};

    // Check if there's an override for this date
    if (rosterData[date]) {
        return { date, location: rosterData[date] };
    }

    // Otherwise use default roster based on day of week
    const dayOfWeek = new Date(date).getDay();
    return { date, location: user.defaultRoster[dayOfWeek] };
};
