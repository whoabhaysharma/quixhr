import { Response, NextFunction } from 'express';
import * as authService from './auth.service';

/**
 * Register organization admin
 * POST /api/v1/auth/register
 */
export const registerOrganizationAdmin = async (req: any, res: Response, next: NextFunction) => {
    try {
        const { email, name, password, organizationName } = req.body;

        const result = await authService.registerOrganizationAdmin({
            email,
            name,
            password,
            organizationName,
        });

        res.status(201).json({
            status: 'success',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Register via invite
 * POST /api/v1/auth/register/invite
 */
export const registerViaInvite = async (req: any, res: Response, next: NextFunction) => {
    try {
        const { email, name, password, inviteToken } = req.body;

        const result = await authService.registerViaInvite({
            email,
            name,
            password,
            inviteToken,
        });

        res.status(201).json({
            status: 'success',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Login
 * POST /api/v1/auth/login
 */
export const login = async (req: any, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);

        res.status(200).json({
            status: 'success',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Verify email
 * POST /api/v1/auth/verify-email
 */
export const verifyEmail = async (req: any, res: Response, next: NextFunction) => {
    try {
        const { email, otp } = req.body;
        const result = await authService.verifyEmail(email, otp);

        res.status(200).json({
            status: 'success',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Resend verification email
 * POST /api/v1/auth/resend-verification
 */
export const resendVerificationEmail = async (req: any, res: Response, next: NextFunction) => {
    try {
        const { email } = req.body;
        const result = await authService.resendVerificationEmail(email);

        res.status(200).json({
            status: 'success',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};
