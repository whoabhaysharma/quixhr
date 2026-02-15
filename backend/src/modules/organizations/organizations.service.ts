import { prisma } from '../../utils/prisma';
import { AppError } from '../../utils/appError';

export const create = async (name: string) => {
    const organization = await prisma.organization.create({
        data: { name },
    });

    return organization;
};

export const getAll = async () => {
    const organizations = await prisma.organization.findMany({
        include: {
            users: {
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                },
            },
        },
    });

    return organizations;
};

export const getById = async (id: string) => {
    const organization = await prisma.organization.findUnique({
        where: { id },
        include: {
            users: {
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                },
            },
        },
    });

    if (!organization) {
        throw new AppError('Organization not found', 404);
    }

    return organization;
};

export const getCurrent = async (organizationId: string) => {
    const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
        include: {
            users: {
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                },
            },
        },
    });

    if (!organization) {
        throw new AppError('Organization not found', 404);
    }

    return organization;
};

export const update = async (id: string, organizationId: string, name: string) => {
    // Verify user is updating their own organization
    if (id !== organizationId) {
        throw new AppError('Unauthorized', 403);
    }

    const organization = await prisma.organization.update({
        where: { id },
        data: { name },
    });

    return organization;
};

export const deleteOrganization = async (id: string, organizationId: string) => {
    // Verify user is deleting their own organization
    if (id !== organizationId) {
        throw new AppError('Unauthorized', 403);
    }

    // Check if organization has users
    const organization = await prisma.organization.findUnique({
        where: { id },
        include: { users: true },
    });

    if (!organization) {
        throw new AppError('Organization not found', 404);
    }

    if (organization.users.length > 0) {
        throw new AppError('Cannot delete organization with users', 400);
    }

    await prisma.organization.delete({
        where: { id },
    });

    return { message: 'Organization deleted successfully' };
};
