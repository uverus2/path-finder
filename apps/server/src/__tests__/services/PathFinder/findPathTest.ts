import {sampleMeshParser, resolution, maxBound, minBound, gridStart, gridEnd} from "../../fixtures/testData";
import {WalkableSpace} from "../../../services/PathFinder/walkableSpace";
import type {FindPathAStarInterface} from "../../../services/PathFinder/types";
import {FindPathAStar} from "../../../services/PathFinder/findPath";

describe("FindPathAStar Logic", () => {
    let walkableSpace : Set<string>;

    beforeAll(() => {
        const walkableSpaceCalculator = new WalkableSpace(minBound, maxBound, resolution, sampleMeshParser);
        walkableSpace = walkableSpaceCalculator.execute();
    });

    it("should find a path that avoids obstacles", () => {
        const pathFinder: FindPathAStarInterface = new FindPathAStar(resolution, gridStart, gridEnd, walkableSpace),
            controlPoints: number[][] = pathFinder.execute();

        expect(controlPoints.length).toBeGreaterThan(0);
    });

    it("should return a continuous path and not teleport so every step must be a neighbor", () => {
        const pathFinder: FindPathAStarInterface = new FindPathAStar(resolution, gridStart, gridEnd, walkableSpace),
            controlPoints: number[][] = pathFinder.execute();

        for (let index: number = 0; index < controlPoints.length - 1; index++) {
            const currentStep: number[] = controlPoints[index],
                nextStep: number[] = controlPoints[index+1],
                distance: number = Math.hypot(
                    nextStep[0] - currentStep[0],
                    nextStep[1] - currentStep[1],
                    nextStep[2] - currentStep[2]
                );

            expect(distance).toBeLessThan(9);
        }
    });

    it("should return a path containing just the start point if start and end are equal", () => {
        const point: number[] = [0, 0, 10],
            pathFinder: FindPathAStarInterface = new FindPathAStar(resolution, point, point, walkableSpace),
            controlPoints: number[][] = pathFinder.execute();

        expect(controlPoints.length).toBeGreaterThan(0);
        expect(controlPoints[0]).toEqual(point);
    });

    it("should return an empty path if the end point is not in walkable space", () => {
        const gridStart: number[] = [0, 0, 10],
            solidWall: number[] = [0, 0, 50];

        expect(walkableSpace.has(solidWall.join(','))).toBe(false);

        const pathFinder = new FindPathAStar(resolution, gridStart, solidWall, walkableSpace),
            controlPoints: number[][] = pathFinder.execute();

        expect(controlPoints).toEqual([]);
    });

    it("should return empty path if start and end are valid but separated but cannot be connected", () => {
        const islandA = "0,0,0",
            islandB = "100,100,100",
            brokenWalkableMap = new Set([islandA, islandB]),
            pathFinder = new FindPathAStar(5, [0,0,0], [100,100,100], brokenWalkableMap),
            controlPoints: number[][] = pathFinder.execute();

        expect(controlPoints).toEqual([]);
    });
});