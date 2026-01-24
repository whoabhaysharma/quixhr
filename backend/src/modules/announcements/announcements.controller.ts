import { Request, Response, NextFunction } from 'express';
import { AnnouncementService } from './announcements.service';
import { createAnnouncementSchema, pinAnnouncementSchema } from './announcements.schema';
import { AppError } from '@/utils/appError';

export const createAnnouncement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { organizationId, employeeId } = req.user!;

    if (!organizationId) {
      return next(new AppError('Organization ID is missing in token', 400));
    }
    if (!employeeId) {
        return next(new AppError('User is not linked to an employee record', 400));
    }

    const data = createAnnouncementSchema.parse(req.body);
    const announcement = await AnnouncementService.create(organizationId, employeeId, data);

    res.status(201).json({ status: 'success', data: announcement });
  } catch (error) {
    next(error);
  }
};

export const getAnnouncements = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { organizationId } = req.user!;
    if (!organizationId) {
      return next(new AppError('Organization ID is missing in token', 400));
    }

    const announcements = await AnnouncementService.findAll(organizationId);
    res.status(200).json({ status: 'success', data: announcements });
  } catch (error) {
    next(error);
  }
};

export const deleteAnnouncement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { organizationId, userId, role } = req.user!;
     if (!organizationId) {
      return next(new AppError('Organization ID is missing in token', 400));
    }

    const { id } = req.params;

    await AnnouncementService.delete(organizationId, id, userId, role);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const pinAnnouncement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { organizationId } = req.user!;
     if (!organizationId) {
      return next(new AppError('Organization ID is missing in token', 400));
    }

    const { id } = req.params;
    const { isPinned } = pinAnnouncementSchema.parse(req.body);

    const announcement = await AnnouncementService.updatePin(organizationId, id, isPinned);
    res.status(200).json({ status: 'success', data: announcement });
  } catch (error) {
    next(error);
  }
};
