import { Router } from 'express';
import * as authController from './auth.controller';

const router = Router();

router.post('/register', authController.registerOrganizationAdmin);
router.post('/register/invite', authController.registerViaInvite);
router.post('/login', authController.login);

export const authRoutes = router;
