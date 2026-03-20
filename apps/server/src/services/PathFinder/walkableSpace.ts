import {FaceBounds} from "./types";
import type { WalkableSpaceInterface } from "./types";
import {ParsedObjData} from "../ObjParser/types";

export class WalkableSpace implements WalkableSpaceInterface{
    private readonly minBound: number[];
    private readonly maxBound: number[];
    private readonly resolution: number;
    private mesh: ParsedObjData;

    constructor(minBound: number[], maxBound: number[], resolution: number, mesh: ParsedObjData) {
        this.minBound = minBound;
        this.maxBound = maxBound;
        this.resolution = resolution;
        this.mesh = mesh;
    }

    /**
     * Calculates the walkable space within the bounding box of the mesh by checking points at a
     * certain resolution and determining if they are inside the mesh.
     * @return Set<string>>
     */
    public execute(): Set<string>
    {
        const resolution: number = this.resolution,
            walkableNodes = new Set<string>(), //using set to avoid duplicates and for O(1) lookups, arrays will be 0(n)
            faceBounds: FaceBounds[] = this.getFaceBounds();

        const startX: number = Math.round(this.minBound[0] / resolution) * resolution;
        const startY: number = Math.round(this.minBound[1] / resolution) * resolution;
        const startZ: number = Math.round(this.minBound[2] / resolution) * resolution;

        for(let x: number = startX; x <= this.maxBound[0]; x += resolution) {
            for(let y: number = startY; y <= this.maxBound[1]; y += resolution) {
                for(let z: number = startZ; z <= this.maxBound[2]; z += resolution) {
                    const pointToCheck: number[] = [x, y, z];

                    if (this.isPointInsideMesh(pointToCheck, faceBounds)) {
                        const key = `${x + 0},${y + 0},${z + 0}`;
                        walkableNodes.add(key);
                    }
                }
            }
        }

        return walkableNodes;
    }

    /**
     * Checks if a ray cast from the point in the positive X direction intersects with the triangle defined by the three vertices.
     * @param point
     * @param triangleVertices
     * @private
     * @return boolean
     */
    private checkRayIntersectsTriangle(point: number[], triangleVertices: number[][]): boolean {
        const EPSILON = 0.0000001;
        const [vertex0, vertex1, vertex2] = triangleVertices;

        const edgeVector1: number[] = [
            vertex1[0] - vertex0[0],
            vertex1[1] - vertex0[1],
            vertex1[2] - vertex0[2]
        ];
        const edgeVector2: number[] = [
            vertex2[0] - vertex0[0],
            vertex2[1] - vertex0[1],
            vertex2[2] - vertex0[2]
        ];

        const rayDirection: number[] = [1, 0, 0];
        const pVector: number[] = [
            rayDirection[1] * edgeVector2[2] - rayDirection[2] * edgeVector2[1],
            rayDirection[2] * edgeVector2[0] - rayDirection[0] * edgeVector2[2],
            rayDirection[0] * edgeVector2[1] - rayDirection[1] * edgeVector2[0]
        ];

        const determinant: number = (
            edgeVector1[0] * pVector[0] +
            edgeVector1[1] * pVector[1] +
            edgeVector1[2] * pVector[2]
        );


        if (determinant > -EPSILON && determinant < EPSILON) return false;

        const inverseDeterminant: number = 1.0 / determinant;
        const distanceToVertex0: number[] = [
            point[0] - vertex0[0],
            point[1] - vertex0[1],
            point[2] - vertex0[2]
        ];

        const uCoordinate: number = inverseDeterminant * (
            distanceToVertex0[0] * pVector[0] +
            distanceToVertex0[1] * pVector[1] +
            distanceToVertex0[2] * pVector[2]
        );

        if (uCoordinate < 0.0 || uCoordinate > 1.0) return false;

        const qVector: number[] = [
            distanceToVertex0[1] * edgeVector1[2] - distanceToVertex0[2] * edgeVector1[1],
            distanceToVertex0[2] * edgeVector1[0] - distanceToVertex0[0] * edgeVector1[2],
            distanceToVertex0[0] * edgeVector1[1] - distanceToVertex0[1] * edgeVector1[0]
        ];

        const vCoordinate: number = inverseDeterminant * (
            rayDirection[0] * qVector[0] +
            rayDirection[1] * qVector[1] +
            rayDirection[2] * qVector[2]
        );

        if (vCoordinate < 0.0 || uCoordinate + vCoordinate > 1.0) return false;

        const hitDistance: number = inverseDeterminant * (
            edgeVector2[0] * qVector[0] +
            edgeVector2[1] * qVector[1] +
            edgeVector2[2] * qVector[2]
        );

        return hitDistance > EPSILON;
    }

    /**
     * Precomputes the Y and Z bounds for each face to optimize our ray triangle intersection tests.
     * @private
     * @return FaceBounds[]
     */
    private getFaceBounds(): FaceBounds[] {
        return this.mesh.faces.map((face: number[]) => {
            let minY: number = Infinity;
            let maxY: number = -Infinity;
            let minZ: number = Infinity;
            let maxZ: number = -Infinity;

            for (const vertexIndex of face) {
                const vertex: number[] = this.mesh.vertices[vertexIndex];

                if (vertex[1] < minY) minY = vertex[1];
                if (vertex[1] > maxY) maxY = vertex[1];

                if (vertex[2] < minZ) minZ = vertex[2];
                if (vertex[2] > maxZ) maxZ = vertex[2];
            }

            return { minY, maxY, minZ, maxZ };
        });
    }


    /**
     * Determines if a given point is inside the mesh. By performing a raycast.
     * @param currentPoint
     * @param faceBounds
     * @private
     * @return boolean
     */
    private isPointInsideMesh(currentPoint: number[], faceBounds: FaceBounds[]): boolean {
        let intersectionCount: number = 0;

        for (let index: number = 0; index < this.mesh.faces.length; index++) {
            const bounds: FaceBounds = faceBounds[index];

            // Our ray shoots along the X-axis. If the point's Y or Z is outside
            // the triangle's min/max box, it is impossible for the ray to hit it.
            if (
                currentPoint[1] < bounds.minY || currentPoint[1] > bounds.maxY ||
                currentPoint[2] < bounds.minZ || currentPoint[2] > bounds.maxZ
            ) {
                continue;
            }

            // Only if the point is in the "shadow" of the triangle do we do
            // the vertex lookups and the Möller-Trumbore math.
            const face: number[] = this.mesh.faces[index];
            for (let j: number = 1; j < face.length - 1; j++) {
                const triangle: number[][] = [
                    this.mesh.vertices[face[0]],
                    this.mesh.vertices[face[j]],
                    this.mesh.vertices[face[j + 1]]
                ];

                if (this.checkRayIntersectsTriangle(currentPoint, triangle)) {
                    intersectionCount++;
                }
            }
        }

        //If number is ODD we are inside the mesh because we passed through one wall
        //If number is EVEN we are outside the mesh because we passed through two walls (entering and exiting)
        return intersectionCount % 2 !== 0;
    }
}