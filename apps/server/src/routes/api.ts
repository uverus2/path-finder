import { Router } from 'express';
import { group } from '../lib/routeHelper';
import asyncHandler from '../lib/asyncHandler';
import DataController from '../controllers/DataController';

const v1: Router = group((router: Router) => {
    router.use('/index', group((v1: Router) => {
        v1.post('/get-path-data', asyncHandler(DataController.getPathData));
    }));
});

export default v1;