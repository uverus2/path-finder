import * as z from "zod";

const Point3D = z.array(z.number()).length(3);

export const PathFinderRequest = z.object({
    startPoint: Point3D,
    endPoint: Point3D,
    preferredRadius: z.number().positive().max(100),
});

export type PathFinderRequestType = z.infer<typeof PathFinderRequest>

export interface PathFindingResult {
    spline: Array<{ x: number; y: number; z: number }>;
    minRadiusUsed: number;
    length: number;
    computeTime: number;
    success: boolean;
}