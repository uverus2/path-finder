import { Response } from 'express';
import type { ResponseObject, ErrorApiResponse } from "@repo/types/response";

export abstract class BaseController {

    /**
     * Helper method to send a consistent response object.
     * @param res
     * @param data
     * @param status
     * @protected
     */
    protected sendResponse<Data>(
        res: Response<ResponseObject<Data>>,
        data: Data,
        status: number = 200
    ): Response<ResponseObject<Data>> {
        const returnData = {
            data,
            status,
            error: null
        }

        return res.status(status).json(returnData);
    }

    /**
     * Helper method to send a consistent error response object.
     * @param res
     * @param error
     * @param status
     * @protected
     */
    protected sendError(
        res: Response<ResponseObject>,
        error: ErrorApiResponse,
        status: number = 500
    ): Response<ResponseObject> {

        const returnData = {
            data: null,
            status,
            error
        }

        return res.status(status).json(returnData);
    }
}