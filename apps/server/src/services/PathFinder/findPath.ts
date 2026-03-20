import type {FindPathAStarInterface, PathNode} from "./types";

export class FindPathAStar implements FindPathAStarInterface{
    private readonly resolution: number;
    private readonly start: number[];
    private readonly end: number[];
    private walkableSpace: Set<string>;

    constructor(resolution: number, start: number[], end: number[], walkableSpace: Set<string>) {
        this.resolution = resolution;
        this.start = start;
        this.end = end;
        this.walkableSpace = walkableSpace;
    }

    /**
     * Executes the A* pathfinding algorithm to find a path from the start point to the end point
     * while navigating through the walkable space.
     *
     * @return number[][]
     */
    public execute(): number[][] {
        //If the end point is unreachable (not in walkable space), return an empty path
        const endKey: string = this.end.join(',');
        if (!this.walkableSpace.has(endKey)) {
            return [];
        }

        //If the start point is not in walkable space, return an empty path
        const startKey: string = this.start.join(',');
        if (!this.walkableSpace.has(startKey)) {
            return [];
        }

        let openList: PathNode[] = [];
        const closedList = new Set<string>();

        const startNode: PathNode = {
            key: this.start.join(','),
            position: this.start,
            gCost: 0,
            hCost: this.getDistance(this.start, this.end),
            fCost: this.getDistance(this.start, this.end)
        };

        openList.push(startNode);

        while (openList.length > 0) {
            openList.sort((a: PathNode, b: PathNode) => a.fCost - b.fCost);
            const current: PathNode = openList.shift()!;

            closedList.add(current.key);

            if (this.isReached(current.position, this.end)) {
                return this.retracePath(current);
            }

            for (let dx: number = -this.resolution; dx <= this.resolution; dx += this.resolution) {
                for (let dy: number = -this.resolution; dy <= this.resolution; dy += this.resolution) {
                    for (let dz: number = -this.resolution; dz <= this.resolution; dz += this.resolution) {

                        if (dx === 0 && dy === 0 && dz === 0) continue; // Skip itself

                        const neighborPos: number[] = [
                            current.position[0] + dx,
                            current.position[1] + dy,
                            current.position[2] + dz
                        ];

                        const neighborKey: string = neighborPos.join(',');

                        if (!this.walkableSpace.has(neighborKey) || closedList.has(neighborKey)) {
                            continue;
                        }

                        const moveCost: number = this.getDistance(current.position, neighborPos);
                        const newGCost: number = current.gCost + moveCost;

                        let neighborNode: PathNode | undefined = openList.find(n => n.key === neighborKey);

                        if (!neighborNode || newGCost < neighborNode.gCost) {
                            if (!neighborNode) {
                                neighborNode = {
                                    key: neighborKey,
                                    position: neighborPos,
                                    gCost: newGCost,
                                    hCost: this.getDistance(neighborPos, this.end),
                                    fCost: 0,
                                    parent: current
                                };

                                neighborNode.fCost = neighborNode.gCost + neighborNode.hCost;
                                openList.push(neighborNode);
                            } else {
                                neighborNode.gCost = newGCost;
                                neighborNode.fCost = neighborNode.gCost + neighborNode.hCost;
                                neighborNode.parent = current;
                            }
                        }
                    }
                }
            }
        }

        return [];
    }

    /**
     * Calculates the Euclidean distance between two points in 3D space.
     * @param a
     * @param b
     * @private
     */
    private getDistance(a: number[], b: number[]): number {
        return Math.sqrt((a[0] - b[0])**2 + (a[1] - b[1])**2 + (a[2] - b[2])**2);
    }

    /**
     * Checks if the current position has reached the target position.
     * @param pos
     * @param target
     * @private
     */
    private isReached(pos: number[], target: number[]): boolean {
        return pos[0] === target[0] && pos[1] === target[1] && pos[2] === target[2];
    }

    /**
     * Retraces the path from the end node back to the start node by following the parent references.
     * @param endNode
     * @private
     */
    private retracePath(endNode: PathNode): number[][] {
        const path: number[][] = [];
        let current: PathNode | undefined = endNode;

        while (current) {
            path.push(current.position);
            current = current.parent;
        }

        return path.reverse();
    }
}