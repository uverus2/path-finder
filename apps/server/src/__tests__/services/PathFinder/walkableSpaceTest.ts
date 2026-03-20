import {sampleMeshParser, resolution, maxBound, minBound} from "../../fixtures/testData";
import {WalkableSpace} from "../../../services/PathFinder/walkableSpace";

describe("Wallcable Space logic", () => {
    it('should calculate walkable space correctly', () => {
        const walkableSpaceCalculator = new WalkableSpace(minBound, maxBound, resolution, sampleMeshParser),
            walkableSpace: Set<string> = walkableSpaceCalculator.execute(),
            expectedKey = "0,0,10";

        expect(walkableSpace.size).toBeGreaterThan(0);
        expect(walkableSpace.has(expectedKey)).toBe(true);
    });

    it('should not mark walls as walkable space', () => {
        const walkableSpaceCalculator = new WalkableSpace(minBound, maxBound, resolution, sampleMeshParser),
            walkableSpace: Set<string> = walkableSpaceCalculator.execute(),
            solidFloor = "0,0,50";

        expect(walkableSpace.has(solidFloor)).toBe(false);
    });

    it('should not mark points outside of define bounds as walkable', () => {
        const walkableSpaceCalculator = new WalkableSpace(minBound, maxBound, resolution, sampleMeshParser),
            walkableSpace: Set<string> = walkableSpaceCalculator.execute(),
            allKeys: string [] = Array.from(walkableSpace),
            [x, y, z] = allKeys[0].split(",").map(Number);

        expect(x).toBeGreaterThanOrEqual(minBound[0]);
        expect(y).toBeGreaterThanOrEqual(minBound[1]);
        expect(z).toBeGreaterThanOrEqual(minBound[2]);
    });

    it('should generate smaller walkable space when resolution is increased', () => {
        const baseWalkableSpaceCalculator = new WalkableSpace(minBound, maxBound, resolution, sampleMeshParser),
            baseWalkableSpace: Set<string> = baseWalkableSpaceCalculator.execute();

        const biggerWalkableSpaceCalculator = new WalkableSpace(minBound, maxBound, 10.00, sampleMeshParser),
            biggerWalkableSpace: Set<string> = biggerWalkableSpaceCalculator.execute();

        expect(biggerWalkableSpace.size).toBeLessThan(baseWalkableSpace.size);
    });
});