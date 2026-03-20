import type {ParsedObjData} from "../ObjParser/types";
import { promises as fsp } from 'fs';
import fs from 'fs';
import path from "path";
import type { CacherInterface } from "./types";

export class Cacher implements CacherInterface {
    private cacheFilePath: string = path.join(__dirname, "../../cache/parsedDataCache-");

    /**
     * Caches the parsed data to a json file for today.
     * @param parsedData
     */
    public cacheData = async (parsedData: ParsedObjData): Promise<void> => {
        const todayDate: string = new Date().toISOString().split('T')[0],
            cacheFileName: string = this.cacheFilePath + todayDate + '.json';

        if (fs.existsSync(cacheFileName)) {
            return;
        }

        try {
            const jsonData: string = JSON.stringify(parsedData);
            await fsp.writeFile(cacheFileName, jsonData, 'utf-8');
        } catch (error) {
            let message: string = 'Failed to cache data';

            if (error instanceof Error) {
                message = error.message;
            }

           throw new Error(message);
        }
    }

    /**
     * Gets the cached parsed data from a json file if found for today.
     * @return ParsedObjData | null
     */
    public getCachedData = (): ParsedObjData | null => {
        const todayDate: string = new Date().toISOString().split('T')[0],
            cacheFileName: string = this.cacheFilePath + todayDate + '.json';

        if (!fs.existsSync(cacheFileName)) {
            return null;
        }

        const fileBuffer: Buffer<ArrayBuffer> = fs.readFileSync(cacheFileName),
            text: string = fileBuffer.toString('utf-8');

        return JSON.parse(text) as ParsedObjData;
    }

}