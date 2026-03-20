import fs from 'fs';
import type {ObjParserInterface, ParsedObjData} from "./types";

enum ObjItemType {
    //Array of coordinates that define a point in 3D space, like (x, y, z)
    Vertex = 'v', //point in space where two or more lines meet. Its literally just a dot where 2 lines meet.

    //Array of vertex indexes (indices) that point to vertex coordinates. Reuse the coordinates instead of defining them again.
    Face = 'f' //flat surface in 3d model, kinda like a wall that you cannot cross
}

class ObjParser implements ObjParserInterface {
    private readonly filePath: string;

    constructor(filePath: string) {
        //We need to parse one file per requirements.
        this.filePath = filePath;
    }

    /**
     * Reads the .obj file from the specified path and parses its content to extract vertices and faces.
     */
    public parseObjFile = (): ParsedObjData => {
        const fileBuffer: Buffer<ArrayBuffer> = fs.readFileSync(this.filePath),
            text: string = fileBuffer.toString('utf-8');

        return this.parseRawText(text);
    }

    /**
     * Parses the raw text content of the .obj file to extract vertices and faces.
     * @param text
     */
    private parseRawText = (text: string): ParsedObjData => {
        const vertices: number[][] = [], //Draws the dots in the mesh
            faces: number[][] = [], //Defines the surfaces by connecting the vertices with triangles
            lines: string[] = text.split('\n');

        for(const line of lines) {
            const partsBySpace: string[] = line.trim().split(/\s+/); // Split by whitespace

            const itemType: string = partsBySpace[0];

            if(itemType === ObjItemType.Vertex) {
                //-498.0117 -195.6053 0.0000
                const [X, Y, Z]: number[] = partsBySpace.slice(1).map((coordinate: string) => Number(coordinate));

                vertices.push([
                    X, Y, Z
                ]);
            } else if(itemType === ObjItemType.Face) {
                // 15//14  11//10  10//9  20//18
                // Vertex Index // Normal Index
                const faceIndices: number[] = partsBySpace.slice(1).map((vertexBlock: string) => {
                    const vertexIndexStr: string = vertexBlock.split('/')[0];
                    return parseInt(vertexIndexStr) - 1;
                });

                //Separate up to 8 sided face into 2 triangles.
                //We need 2 perfectly flat surfaces (triangles) instead of 4, 6 or 8 sided shape that could be bent or folded.
                //A Triangle is the only shape in the universe that is guaranteed to be perfectly flat.
                for(let index: number = 1; index < faceIndices.length - 1; index++) {
                    faces.push(
                        [
                            faceIndices[0], //Use first vertex as a common point for all triangles in THIS face
                            faceIndices[index], //Left Wall of triangle
                            faceIndices[index + 1] //Right Wall of triangle
                        ]
                    );
                }
            }
        }

        return { vertices, faces };
    }
}

export default ObjParser;