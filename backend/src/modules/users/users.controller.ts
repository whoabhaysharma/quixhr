import { Response, NextFunction } from 'express';
import * as usersService from './users.service';
import { AuthRequest } from '../../shared/middleware';

export const getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        // Use tenant context from authenticated user
        const organizationId = req.organizationId!;
        const users = await usersService.getAll(organizationId);

        res.status(200).json({
            status: 'success',
            data: users,
        });
    } catch (error) {
        next(error);
    }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizationId = req.organizationId!;
        const user = await usersService.getById(id, organizationId);

        res.status(200).json({
            status: 'success',
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { name, role } = req.body;
        const organizationId = req.organizationId!;
        const user = await usersService.update(id, organizationId, { name, role });

        res.status(200).json({
            status: 'success',
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizationId = req.organizationId!;
        const result = await usersService.deleteUser(id, organizationId);

        res.status(200).json({
            status: 'success',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const updateDefaultRoster = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { defaultRoster } = req.body;
        const organizationId = req.organizationId!;
        const user = await usersService.updateDefaultRoster(id, organizationId, defaultRoster);

        res.status(200).json({
            status: 'success',
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

export const updateRosterOverride = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { date, location } = req.body;
        const organizationId = req.organizationId!;
        const user = await usersService.updateRosterOverride(id, organizationId, date, location);

        res.status(200).json({
            status: 'success',
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

export const getRosterForDate = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { date } = req.query;
        const organizationId = req.organizationId!;
        const roster = await usersService.getRosterForDate(id, organizationId, date as string);

        res.status(200).json({
            status: 'success',
            data: roster,
        });
    } catch (error) {
        next(error);
    }
};
