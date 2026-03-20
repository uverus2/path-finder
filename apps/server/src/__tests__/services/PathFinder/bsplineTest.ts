import {WalkableSpace} from "../../../services/PathFinder/walkableSpace";
import {sampleMeshParser, resolution, maxBound, minBound, gridStart, gridEnd} from "../../fixtures/testData";
import type {BSplineInterface, FindPathAStarInterface} from "../../../services/PathFinder/types";
import {FindPathAStar} from "../../../services/PathFinder/findPath";
import {BSpline} from "../../../services/PathFinder/bspline";

describe("Creation of bspline logic", () => {
    let controlPoints : number[][];

    beforeAll(() => {
        const walkableSpaceCalculator = new WalkableSpace(minBound, maxBound, resolution, sampleMeshParser),
            walkableSpace = walkableSpaceCalculator.execute(),
            pathFinder: FindPathAStarInterface = new FindPathAStar(resolution, gridStart, gridEnd, walkableSpace);

        controlPoints = pathFinder.execute()
    });

   it('should create bsplne array if path is found', ()=> {
       const splineGenerator: BSplineInterface = new BSpline(controlPoints),
           splinePoints: number[][] = splineGenerator.execute();

       expect(splinePoints.length).toBeGreaterThan(0);
   });

    it('should have more points then the wallcable area', ()=> {
        const splineGenerator: BSplineInterface = new BSpline(controlPoints),
            splinePoints: number[][] = splineGenerator.execute();

        expect(splinePoints.length).toBeGreaterThan(controlPoints.length);
    });

    it('should handle a simple straight line (2 points)', () => {
        const splineGenerator: BSplineInterface = new BSpline([[0, 0, 0], [100, 0, 0]]),
            splinePoints: number[][] = splineGenerator.execute();

        expect(splinePoints.length).toBeGreaterThan(0);

        const midPoint = splinePoints[Math.floor(splinePoints.length / 2)];
        expect(midPoint[1]).toBeCloseTo(0);
        expect(midPoint[2]).toBeCloseTo(0);
    });

    it('should start and end at the same control points', () => {
        //We need to force bspine to start and end at the control points
        //the curve (spline) does not touch the control points it floats near them.
        const startPoint: number[] = controlPoints[0],
            endPoint: number[] = controlPoints[controlPoints.length - 1],
            clampedInput: number [][] = [
                startPoint, startPoint, ...controlPoints, endPoint, endPoint
        ];

        const splineGenerator: BSplineInterface = new BSpline(clampedInput),
            splinePoints: number[][] = splineGenerator.execute(),
            firstSpline: number[] = splinePoints[0],
            lastSpline: number[] = splinePoints[splinePoints.length - 1];

        expect(firstSpline[0]).toBeCloseTo(startPoint[0], 1);
        expect(firstSpline[1]).toBeCloseTo(startPoint[1], 1);
        expect(firstSpline[2]).toBeCloseTo(startPoint[2], 1);

        expect(lastSpline[0]).toBeCloseTo(endPoint[0], 1);
        expect(lastSpline[1]).toBeCloseTo(endPoint[1], 1);
        expect(lastSpline[2]).toBeCloseTo(endPoint[2], 1);
    });

    it('should return an empty array if input control points are empty', () => {
        const splineGenerator: BSplineInterface = new BSpline([]),
            splinePoints: number[][] = splineGenerator.execute();

        expect(splinePoints).toEqual([]);
    });
});