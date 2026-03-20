import type {BSplineInterface} from "./types";

export class BSpline implements BSplineInterface {
    private readonly controlPoints: number[][];
    private stepsPerSegment: number = 10;
    private minRadiusUsed: number = Infinity;
    private totalLength: number = 0;

    constructor(controlPoints: number[][]) {
        this.controlPoints = controlPoints;
    }

    /**
     * Getter for the sharpest turn found in the path
     */
    public getMinRadius(): number {
        // If the path is a straight line, minRadiusUsed stays Infinity.
        // We return 0 or a very high number depending on your preference.
        return this.minRadiusUsed;
    }

    /**
     * Getter for the total mathematical length of the smooth curve
     */
    public getTotalLength(): number {
        return this.totalLength;
    }

    /**
     * Generates a B-Spline curve from the control points using a simple uniform B-Spline formula.
     */
    public execute(): number[][] {
        const spline: number[][] = [];

        if (this.controlPoints.length < 3) {
            return this.controlPoints
        }

        //Reset values in case execute is called multiple times
        this.minRadiusUsed = Infinity;
        this.totalLength = 0;

        for (let index: number = 0; index < this.controlPoints.length - 2; index++) {
            const p0: number[] = this.controlPoints[index];
            const p1: number[] = this.controlPoints[index + 1];
            const p2: number[] = this.controlPoints[index + 2];

            for (let t: number = 0; t <= 1; t += 1 / this.stepsPerSegment) {
                const a: number = 0.5 * Math.pow(1 - t, 2);
                const b: number = 0.5 + t - Math.pow(t, 2);
                const c: number = 0.5 * Math.pow(t, 2);

                const currentPoint: number[] = [
                    a * p0[0] + b * p1[0] + c * p2[0],
                    a * p0[1] + b * p1[1] + c * p2[1],
                    a * p0[2] + b * p1[2] + c * p2[2]
                ];

                if (spline.length > 0) {
                    this.totalLength += this.getDistance(spline[spline.length - 1], currentPoint);
                }

                if (spline.length > 1) {
                    const r: number = this.calculateRadius(
                        spline[spline.length - 2],
                        spline[spline.length - 1],
                        currentPoint
                    );
                    if (r < this.minRadiusUsed) {
                        this.minRadiusUsed = r;
                    }
                }

                spline.push(currentPoint);
            }
        }

        return spline;
    }

    /**
     *
     * @param p1
     * @param p2
     * @private
     */
    private getDistance(p1: number[], p2: number[]): number {
        return Math.sqrt(
            Math.pow(p2[0] - p1[0], 2) +
            Math.pow(p2[1] - p1[1], 2) +
            Math.pow(p2[2] - p1[2], 2)
        );
    }

    /**
     *
     * @param p1
     * @param p2
     * @param p3
     * @private
     */
    private calculateRadius(p1: number[], p2: number[], p3: number[]): number {
        const a: number = this.getDistance(p1, p2);
        const b: number = this.getDistance(p2, p3);
        const c: number = this.getDistance(p3, p1);

        // Heron's formula for the area of the triangle formed by the 3 points
        const s: number = (a + b + c) / 2;
        const area: number = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));

        // If area is near 0, it's a straight line (Radius = Infinite)
        if (area < 0.00001) return Infinity;

        return (a * b * c) / (4 * area);
    }

}