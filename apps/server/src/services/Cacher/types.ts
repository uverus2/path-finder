import type {ParsedObjData} from "../ObjParser/types";

export interface CacherInterface {
    cacheData(parsedData: ParsedObjData): Promise<void>
    getCachedData(): ParsedObjData | null
}