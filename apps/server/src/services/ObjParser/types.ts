export interface ObjParserInterface {
    parseObjFile(): ParsedObjData;
}

export interface ParsedObjData {
    vertices: number[][];
    faces: number[][];
}