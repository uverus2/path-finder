import {PathFindingResult} from "@repo/types/pathData";
import React from "react";

export interface PathParamsState {
    startPoint: number[] | null;
    endPoint: number[] | null;
    preferredRadius: number;
}

export interface PathDataContextInterface {
    pathData: PathFindingResult | null,
    pathParameters: PathParamsState
    setPathParameters: React.Dispatch<React.SetStateAction<PathParamsState>>,
}