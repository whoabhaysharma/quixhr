import { Response, NextFunction } from 'express';
import * as leavesService from './leaves.service';
import { AuthRequest } from '../../shared/middleware';

export const create = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { startDate, endDate, reason } = req.body;
        const userId = req.user!.userId;
        const organizationId = req.organizationId!;

        const leaveRequest = await leavesService.create({
            userId,
            organizationId,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            reason,
        });

        res.status(201).json({
            status: 'success',
            data: leaveRequest,
        });
    } catch (error) {
        next(error);
    }
};

export const getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { userId, status } = req.query;
        const organizationId = req.organizationId!;

        const leaveRequests = await leavesService.getAll(
            organizationId,
            userId as string,
            status as string
        );

        res.status(200).json({
            status: 'success',
            data: leaveRequests,
        });
    } catch (error) {
        next(error);
    }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizationId = req.organizationId!;
        const leaveRequest = await leavesService.getById(id, organizationId);

        res.status(200).json({
            status: 'success',
            data: leaveRequest,
        });
    } catch (error) {
        next(error);
    }
};

export const approve = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizationId = req.organizationId!;
        const leaveRequest = await leavesService.updateStatus(id, organizationId, 'APPROVED');

        res.status(200).json({
            status: 'success',
            data: leaveRequest,
        });
    } catch (error) {
        next(error);
    }
};

export const reject = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizationId = req.organizationId!;
        const leaveRequest = await leavesService.updateStatus(id, organizationId, 'REJECTED');

        res.status(200).json({
            status: 'success',
            data: leaveRequest,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteLeaveRequest = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizationId = req.organizationId!;
        const result = await leavesService.deleteLeaveRequest(id, organizationId);

        res.status(200).json({
            status: 'success',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};
