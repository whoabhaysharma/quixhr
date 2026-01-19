import { Request, Response } from 'express';
import * as TermsService from './terms.service';
import { catchAsync } from '../../utils/catchAsync';
import { AppError } from '../../utils/appError';

export const createTerms = catchAsync(async (req: Request, res: Response) => {
    const terms = await TermsService.createTerms(req.targetOrganizationId!, req.body);
    res.status(201).json({ status: 'success', data: terms });
});

export const getLatestTerms = catchAsync(async (req: Request, res: Response) => {
    const terms = await TermsService.getLatestTerms(req.targetOrganizationId!);
    res.status(200).json({ status: 'success', data: terms });
});

export const getTermsHistory = catchAsync(async (req: Request, res: Response) => {
    const terms = await TermsService.getTermsHistory(req.targetOrganizationId!);
    res.status(200).json({ status: 'success', data: terms });
});

export const getAcceptanceStatus = catchAsync(async (req: Request, res: Response) => {
    const employeeId = req.user?.employeeId;

    if (!employeeId) {
         return res.status(200).json({ status: 'success', data: { mustAccept: false } });
    }

    const status = await TermsService.getAcceptanceStatus(req.targetOrganizationId!, employeeId);
    res.status(200).json({ status: 'success', data: status });
});

export const acceptTerms = catchAsync(async (req: Request, res: Response) => {
    const { termId } = req.params;
    const employeeId = req.user?.employeeId;

    if (!employeeId) {
        throw new AppError('Only employees can accept terms', 400);
    }

    const acceptance = await TermsService.acceptTerms(employeeId, termId);
    res.status(200).json({ status: 'success', data: acceptance });
});
