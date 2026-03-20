import { ParsedObjData } from "../ObjParser/types";
import type {
  BoundingBoxResult,
  FindPathAStarInterface,
  PathFinderInterface,
  WalkableSpaceInterface,
  BSplineInterface,
} from "./types";
import type { PathFindingResult } from "@repo/types/pathData";

import { WalkableSpace } from "./walkableSpace";
import { FindPathAStar } from "./findPath";
import { BSpline } from "./bspline";

export class PathFinder implements PathFinderInterface {
  private readonly mesh: ParsedObjData;
  private readonly pointA: number[];
  private readonly pointB: number[];
  private readonly preferredRadius: number;

  private resolution: number = 5.0; //Increment (or steps) for checking if points are inside the mesh. Higher faster but less accurate, lower more accurate but slower.

  constructor(
    mesh: ParsedObjData,
    pointA: number[],
    pointB: number[],
    preferredRadius: number,
  ) {
    this.mesh = mesh;
    this.pointA = pointA;
    this.pointB = pointB;
    this.preferredRadius = preferredRadius;
  }

  /**
   * Executes the pathfinding algorithm to find a path from pointA to pointB while navigating around the mesh.
   */
  public execute(): PathFindingResult {
    const startTime: number = performance.now(),
      { minBound, maxBound }: BoundingBoxResult = this.calculateBoundingBoundaries(),
      walkableSpaceCalculator: WalkableSpaceInterface = new WalkableSpace(
        minBound,
        maxBound,
        this.resolution,
        this.mesh,
      ),
      walkableSpace: Set<string> = walkableSpaceCalculator.execute(),
      gridStart: number[] = this.snapToGrid(this.pointA),
      gridEnd: number[] = this.snapToGrid(this.pointB);

    if (!walkableSpace.has(gridStart.join(",")) || !walkableSpace.has(gridEnd.join(","))) {
      return {
        success: false,
        computeTime: performance.now() - startTime,
        length: 0,
        minRadiusUsed: 0,
        spline: [],
      };
    }

    const pathFinder: FindPathAStarInterface = new FindPathAStar(
      this.resolution,
      gridStart,
      gridEnd,
      walkableSpace,
    );

    const controlPoints: number[][] = pathFinder.execute();
    if (controlPoints.length === 0) {
      return {
        success: false,
        computeTime: performance.now() - startTime,
        length: 0,
        minRadiusUsed: 0,
        spline: [{ x: 0, y: 0, z: 0 }],
      };
    }

    const splineGenerator: BSplineInterface = new BSpline(controlPoints),
      splinePoints: number[][] = splineGenerator.execute(),
      actualMinRadius: number = splineGenerator.getMinRadius(),
      actualLength: number = splineGenerator.getTotalLength(),
      isRadiusRespected: boolean = actualMinRadius >= this.preferredRadius;

    return {
      computeTime: performance.now() - startTime,
      length: parseFloat(actualLength.toFixed(2)),
      minRadiusUsed: actualMinRadius === Infinity ? 0 : parseFloat(actualMinRadius.toFixed(4)),
      spline: splinePoints.map((p: number[]) => ({
        x: p[0],
        y: p[1],
        z: p[2],
      })),
      success: isRadiusRespected,
    };
  }

  /**
   * Snaps the given coordinates to the nearest grid point based on the defined resolution.
   * This ensures that our pathfinding algorithm works with discrete points that align with the walkable space grid.
   * @param coordinates
   * @private
   */
  private snapToGrid(coordinates: number[]): number[] {
    const resolution: number = this.resolution;

    return [
      Math.round(coordinates[0] / resolution) * resolution,
      Math.round(coordinates[1] / resolution) * resolution,
      Math.round(coordinates[2] / resolution) * resolution,
    ];
  }

  /**
   * Calculates the bounding box of the mesh to limit our pathfinding search space.
   * @private
   */
  private calculateBoundingBoundaries(): BoundingBoxResult {
    //Find the extremes of the mesh to create a bounding box that encompasses the mesh.
    //We want to limit the box based on the higest coordinates and the lowest from our mesh data
    const minBound: number[] = [Infinity, Infinity, Infinity],
      maxBound: number[] = [-Infinity, -Infinity, -Infinity];

    for (const [x, y, z] of this.mesh.vertices) {
      if (x < minBound[0]) minBound[0] = x;
      if (x > maxBound[0]) maxBound[0] = x;

      if (y < minBound[1]) minBound[1] = y;
      if (y > maxBound[1]) maxBound[1] = y;

      if (z < minBound[2]) minBound[2] = z;
      if (z > maxBound[2]) maxBound[2] = z;
    }

    return { minBound, maxBound };
  }
}
