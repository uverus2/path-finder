import { Router } from 'express';

/**
 * Utility function to create a router group. Inspired by Laravel route group.
 * @param callback
 */
export const group = (callback: (router: Router) => void): Router => {
    const router = Router();
    callback(router);
    return router;
};