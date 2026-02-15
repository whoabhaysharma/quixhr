import { Request, Response, NextFunction } from 'express';
import { Logger } from '../../utils/logger';

export const loggerMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - start;
        Logger.info(`${req.method} ${req.path}`, {
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            ip: req.ip,
        });
    });

    next();
};
