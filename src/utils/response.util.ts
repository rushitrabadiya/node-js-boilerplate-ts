import { Response } from 'express';

export class ResponseUtil {
    public static success<T>(res: Response, data: T, msg: string = 'Success', status: number = 200) {
        return res.status(status).json({
            success: true,
            message: msg,
            data,
        });
    }

    public static error(res: Response, msg: string = 'Error', status: number = 500) {
        return res.status(status).json({
            success: false,
            message: msg,
        });
    }
}
