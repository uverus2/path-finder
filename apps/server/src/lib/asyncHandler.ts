import { Request, Response, NextFunction, RequestHandler } from 'express';

interface CustomError extends Error {
    status?: number;
}

/**
 * Utility function to wrap async route handlers and catch errors.
 * @param cb
 */
const asyncHandler = (cb: RequestHandler): RequestHandler => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await cb(req, res, next);
        } catch (error) {
            const errorData = error as CustomError;
            const statusCode: number = errorData.status || 500;

            res.status(statusCode).json(errorData.message);
        }
    }
}

export default asyncHandler;