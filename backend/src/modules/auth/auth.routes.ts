import { Router } from 'express';
import * as authController from './auth.controller';

const router = Router();

router.post('/register', authController.registerOrganizationAdmin);
router.post('/register/invite', authController.registerViaInvite);
router.post('/login', authController.login);
router.get('/verify-email/:token', authController.verifyEmail);
router.post('/resend-verification', authController.resendVerificationEmail);

export const authRoutes = router;
