import { Router } from 'express';
import { protect, restrictTo } from '@/shared/middleware/auth.middleware';
import * as announcementController from './announcements.controller';

const router = Router();

router.use(protect); // All routes require authentication

router.route('/')
  .get(announcementController.getAnnouncements)
  .post(announcementController.createAnnouncement);

router.route('/:id')
  .delete(announcementController.deleteAnnouncement);

router.route('/:id/pin')
  .patch(
    restrictTo('SUPER_ADMIN', 'ORG_ADMIN', 'HR_ADMIN'),
    announcementController.pinAnnouncement
  );

export default router;
