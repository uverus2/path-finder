import path from "path";
import {z} from "zod";
import { Request, Response } from "express";

import { BaseController } from "./BaseController";
import {PathFinderRequest, PathFinderRequestType, PathFindingResult} from "@repo/types/pathData";

//Services
import ObjParser from "../services/ObjParser";
import type { ObjParserInterface, ParsedObjData } from "../services/ObjParser/types";
import {PathFinder} from "../services/PathFinder";
import type { PathFinderInterface } from "../services/PathFinder/types";
import {Cacher} from "../services/Cacher";
import {CacherInterface} from "../services/Cacher/types";

interface DataInterface {
  objParser: ObjParserInterface;
  getPathData(req: Request, res: Response): void;
}

class DataController extends BaseController implements DataInterface {
  objParser: ObjParserInterface;

  constructor(objParser: ObjParserInterface) {
    super();

    this.objParser = objParser;
  }

    /**
     * Endpoint to get pathfinding data.
     * @param req
     * @param res
     */
  public getPathData = async (req: Request, res: Response) => {
    try {
      const data = req.body,
        validatedData: PathFinderRequestType = PathFinderRequest.parse(data),
        cacher: CacherInterface = new Cacher();

      let parsedData: ParsedObjData|null = cacher.getCachedData();

      if(parsedData === null) {
          parsedData = this.objParser.parseObjFile();
      }

      const pathFinder: PathFinderInterface = new PathFinder(
          parsedData,
          validatedData.startPoint,
          validatedData.endPoint,
          validatedData.preferredRadius
      );

      const pathFindingResult: PathFindingResult = pathFinder.execute();
      await cacher.cacheData(parsedData);

      this.sendResponse<PathFindingResult>(
          res,
          pathFindingResult
      );
    } catch (error) {
      let message: string = "Something went wrong on server";

      if (error instanceof Error) {
        message = error.message;
      }

      if(error instanceof z.ZodError){
        let message: string = error.issues[0].message + ' in the following field: ' + error.issues[0].path.join('->');
        this.sendError(res, {message}, 400);
     }

      this.sendError(res, {
        message,
      });
    }
  };
}

const ObjParserService = new ObjParser(
  path.join(__dirname, "../data/environment.obj"),
);

export default new DataController(ObjParserService);
