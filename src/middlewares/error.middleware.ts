import { Request, Response, NextFunction } from 'express';
import { ResponseUtil } from '../utils/response.util';

export interface AppError extends Error {
    statusCode?: number;
}

export const globalErrorHandler = (err: AppError, req: Request, res: Response, next: NextFunction) => {
    console.error(`[Global Error]:`, err);
    const status = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    return ResponseUtil.error(res, message, status);
};
