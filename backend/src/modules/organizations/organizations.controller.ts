import { Request, Response, NextFunction } from 'express';
import * as organizationsService from './organizations.service';
import { AuthRequest } from '../../shared/middleware';

export const create = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name } = req.body;
        const organization = await organizationsService.create(name);

        res.status(201).json({
            status: 'success',
            data: organization,
        });
    } catch (error) {
        next(error);
    }
};

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const organizations = await organizationsService.getAll();

        res.status(200).json({
            status: 'success',
            data: organizations,
        });
    } catch (error) {
        next(error);
    }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organization = await organizationsService.getById(id);

        res.status(200).json({
            status: 'success',
            data: organization,
        });
    } catch (error) {
        next(error);
    }
};

export const getCurrent = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const organizationId = req.organizationId!;
        const organization = await organizationsService.getCurrent(organizationId);

        res.status(200).json({
            status: 'success',
            data: organization,
        });
    } catch (error) {
        next(error);
    }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        const organizationId = req.organizationId!;
        const organization = await organizationsService.update(id, organizationId, name);

        res.status(200).json({
            status: 'success',
            data: organization,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteOrganization = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizationId = req.organizationId!;
        const result = await organizationsService.deleteOrganization(id, organizationId);

        res.status(200).json({
            status: 'success',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};
