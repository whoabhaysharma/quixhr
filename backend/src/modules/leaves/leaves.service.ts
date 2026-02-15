import { prisma } from '../../utils/prisma';
import { AppError } from '../../utils/appError';

export const create = async (data: {
    userId: string;
    organizationId: string;
    startDate: Date;
    endDate: Date;
    reason?: string;
}) => {
    // Validate dates
    if (data.startDate > data.endDate) {
        throw new AppError('Start date must be before end date', 400);
    }

    const leaveRequest = await prisma.leaveRequest.create({
        data: {
            userId: data.userId,
            startDate: data.startDate,
            endDate: data.endDate,
            reason: data.reason,
            status: 'PENDING',
        },
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    name: true,
                    organizationId: true,
                },
            },
        },
    });

    // Verify user belongs to organization
    if (leaveRequest.user.organizationId !== data.organizationId) {
        throw new AppError('Unauthorized', 403);
    }

    return leaveRequest;
};

export const getAll = async (organizationId: string, userId?: string, status?: string) => {
    const leaveRequests = await prisma.leaveRequest.findMany({
        where: {
            ...(userId && { userId }),
            ...(status && { status }),
            user: {
                organizationId, // Tenant scoping
            },
        },
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    name: true,
                    organizationId: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });

    return leaveRequests;
};

export const getById = async (id: string, organizationId: string) => {
    const leaveRequest = await prisma.leaveRequest.findFirst({
        where: {
            id,
            user: {
                organizationId, // Tenant scoping
            },
        },
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    name: true,
                    organizationId: true,
                },
            },
        },
    });

    if (!leaveRequest) {
        throw new AppError('Leave request not found', 404);
    }

    return leaveRequest;
};

export const updateStatus = async (id: string, organizationId: string, status: 'APPROVED' | 'REJECTED') => {
    const leaveRequest = await prisma.leaveRequest.findFirst({
        where: {
            id,
            user: {
                organizationId, // Tenant scoping
            },
        },
    });

    if (!leaveRequest) {
        throw new AppError('Leave request not found', 404);
    }

    if (leaveRequest.status !== 'PENDING') {
        throw new AppError('Leave request has already been processed', 400);
    }

    const updatedRequest = await prisma.leaveRequest.update({
        where: { id },
        data: { status },
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    name: true,
                },
            },
        },
    });

    // If approved, update user's roster data
    if (status === 'APPROVED') {
        await updateRosterForApprovedLeave(updatedRequest);
    }

    return updatedRequest;
};

export const deleteLeaveRequest = async (id: string, organizationId: string) => {
    const leaveRequest = await prisma.leaveRequest.findFirst({
        where: {
            id,
            user: {
                organizationId, // Tenant scoping
            },
        },
    });

    if (!leaveRequest) {
        throw new AppError('Leave request not found', 404);
    }

    if (leaveRequest.status !== 'PENDING') {
        throw new AppError('Cannot delete processed leave request', 400);
    }

    await prisma.leaveRequest.delete({
        where: { id },
    });

    return { message: 'Leave request deleted successfully' };
};

const updateRosterForApprovedLeave = async (leaveRequest: any) => {
    const user = await prisma.user.findUnique({
        where: { id: leaveRequest.userId },
    });

    if (!user) return;

    const rosterData = (user.rosterData as Record<string, string>) || {};

    // Add LEAVE entries for each day in the leave period
    const currentDate = new Date(leaveRequest.startDate);
    const endDate = new Date(leaveRequest.endDate);

    while (currentDate <= endDate) {
        const dateStr = currentDate.toISOString().split('T')[0];
        rosterData[dateStr] = 'LEAVE';
        currentDate.setDate(currentDate.getDate() + 1);
    }

    await prisma.user.update({
        where: { id: leaveRequest.userId },
        data: { rosterData },
    });
};
