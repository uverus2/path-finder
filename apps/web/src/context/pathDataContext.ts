import {Context, createContext, useContext} from "react";
import {PathDataContextInterface} from "../types/PathFinder";

const PathContext: Context<PathDataContextInterface | undefined> = createContext<PathDataContextInterface | undefined>(undefined);

function usePathContext(): PathDataContextInterface  {
    const context: PathDataContextInterface | undefined = useContext(PathContext);

    if (!context) {
        throw new Error("usePathContext must be used within a PathDataProvider");
    }

    return context;
}

export {
    PathContext,
    usePathContext,
}