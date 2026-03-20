import type {PathFindingResult} from "@repo/types/pathData";

export interface BoundingBoxResult {
    minBound: number[],
    maxBound: number[]
}

export interface FaceBounds {
    minY: number,
    maxY: number,
    minZ: number,
    maxZ: number
}

export interface PathNode {
    key: string;
    position: number[];
    gCost: number;
    hCost: number;
    fCost: number;
    parent?: PathNode;
}

export interface PathFinderInterface {
    execute(): PathFindingResult;
}

export interface FindPathAStarInterface {
    execute(): number[][];
}

export interface WalkableSpaceInterface {
    execute(): Set<string>;
}

export interface BSplineInterface {
    execute(): number[][];
    getMinRadius(): number;
    getTotalLength(): number;
}