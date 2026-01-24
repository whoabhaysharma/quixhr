import { prisma } from '@/utils/prisma';
import { AppError } from '@/utils/appError';
import { z } from 'zod';
import { createAnnouncementSchema, pinAnnouncementSchema } from './announcements.schema';

export class AnnouncementService {
  static async create(organizationId: string, authorId: string, data: z.infer<typeof createAnnouncementSchema>) {
    return await prisma.announcement.create({
      data: {
        ...data,
        organizationId,
        authorId,
      },
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true,
            user: {
                select: {
                    role: true
                }
            }
          },
        },
      },
    });
  }

  static async findAll(organizationId: string) {
    return await prisma.announcement.findMany({
      where: { organizationId },
      orderBy: [
        { isPinned: 'desc' },
        { createdAt: 'desc' },
      ],
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true,
            user: {
                select: {
                    role: true
                }
            }
          },
        },
      },
    });
  }

  static async delete(organizationId: string, id: string, userId: string, role: string) {
    const announcement = await prisma.announcement.findUnique({
      where: { id },
      include: { author: { include: { user: true } } },
    });

    if (!announcement) {
      throw new AppError('Announcement not found', 404);
    }

    if (announcement.organizationId !== organizationId) {
      throw new AppError('Access denied', 403);
    }

    // Allow deletion if admin or if author
    const isAuthor = announcement.author.userId === userId;
    const isAdmin = ['SUPER_ADMIN', 'ORG_ADMIN', 'HR_ADMIN'].includes(role);

    if (!isAuthor && !isAdmin) {
      throw new AppError('Permission denied', 403);
    }

    await prisma.announcement.delete({ where: { id } });
  }

  static async updatePin(organizationId: string, id: string, isPinned: boolean) {
    const announcement = await prisma.announcement.findUnique({
      where: { id },
    });

    if (!announcement) {
      throw new AppError('Announcement not found', 404);
    }

    if (announcement.organizationId !== organizationId) {
      throw new AppError('Access denied', 403);
    }

    return await prisma.announcement.update({
      where: { id },
      data: { isPinned },
    });
  }
}
