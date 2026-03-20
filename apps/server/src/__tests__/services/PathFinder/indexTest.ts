import {PathFinder} from "../../../services/PathFinder";
import {PathFindingResult} from "@repo/types/pathData";
import {sampleMeshParser} from "../../fixtures/testData";

describe("PathFinder Core Logic", () => {

    it("should find a path between two points within the sample mesh", () => {
        const pointA: number[] = [-100, 0, 10],
            pointB: number[] = [100, 0, 10];

        const pathFinder = new PathFinder(sampleMeshParser, pointA, pointB, 5),
            result: PathFindingResult = pathFinder.execute();

        expect(result.success).toBe(true);
        expect(result.spline.length).toBeGreaterThan(0);

        const lastPoint: { x: number, y: number, z: number } = result.spline[result.spline.length - 1],
            difference: number = Math.abs(lastPoint.x - pointB[0]);

        //It should be half the resolution size (2.5), ours is set to 5
        expect(difference).toBeCloseTo(2.5, 1);
    });

    test('should fail if points are under the volume', async () => {
        const pointABelow: number[] = [0, 0, -50],
            pointBBelow: number[] = [100, 0, -50];

        const pathFinderBelow = new PathFinder(sampleMeshParser, pointABelow, pointBBelow, 5),
            resultBelow: PathFindingResult = pathFinderBelow.execute();

        expect(resultBelow.success).toBe(false);
    });

    test('should fail if points are above the volume', () => {
        const pointAAbove: number[] = [0, 0, 200],
            pointBAbove: number[] = [100, 0, 200];

        const pathFinderAbove = new PathFinder(sampleMeshParser, pointAAbove, pointBAbove, 5),
            resultAbove: PathFindingResult = pathFinderAbove.execute();

        expect(resultAbove.success).toBe(false);
    });
});
