import React, {useState} from "react";
import * as z from "zod";

import type {ErrorApiResponse, ResponseObject} from "@repo/types/response";
import {PathFinderRequest, PathFinderRequestType, PathFindingResult} from "@repo/types/pathData";
import {Loading} from "./Loading";
import {ErrorWrapper} from "./ErrorWrapper";
import {Visualiser} from "./Visualiser/Visualiser";
import {PathParamsState} from "../types/PathFinder";
import {VisualiserControls} from "./Visualiser/VisualiserControls";
import {PathContext} from "../context/pathDataContext";

const API_URL = '/api/';

export function PathFinderWrapper() {
    const [pathData, setPathData] = useState<PathFindingResult | null>(null),
        [loading, setLoading] = useState<boolean>(false),
        [errorData, setError] = useState<string | null>(null),
        [submitted, setSubmitted] = React.useState<boolean>(false),
        [pathParameters, setPathParameters] = useState<PathParamsState>({
            startPoint: null,
            endPoint: null,
            preferredRadius: 5.0,
        });

    function resetOnClick() {
        setError(null);
        setSubmitted(false);
        setPathData(null);
        setPathParameters({
            startPoint: null,
            endPoint: null,
            preferredRadius: 5.0,
        });
    }

    async function handleClick() {
        setError(null);
        setLoading(true);

        try {
            const validatedData: PathFinderRequestType = PathFinderRequest.parse(pathParameters),
                response: Response = await fetch(`${API_URL}/get-path-data`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(validatedData),
                });

            if (!response.ok) {
                const errorData: ResponseObject<ErrorApiResponse> = await response.json();
                let message: string = `HTTP error! status: ${response.status}`;

                if(errorData.error && errorData.error.message) {
                    message = errorData.error.message;
                }

                throw new Error(message);
            }

            const data: ResponseObject<PathFindingResult> = await response.json();
            setSubmitted(true);
            setPathData(data.data);
        }catch(error) {
            let message: string = 'Something went wrong';

            if(error instanceof Error) {
                message = error.message;
            }

            if(error instanceof z.ZodError){
                message = error.issues[0].message + ' in the following field: ' + error.issues[0].path.join('->');
            }

            setError(message);
            setLoading(false);
        } finally {
            setLoading(false);
        }
    }

    if(loading) return (<Loading />)

    const computeTime: string = pathData?.computeTime ? pathData.computeTime.toFixed(2) + 'ms' : '0',
        minRadiusUsed: string = pathData?.minRadiusUsed ? pathData.minRadiusUsed.toString() : '0',
        status: string = pathData?.success ? "✅ Valid" : "❌ Invalid";

    return (
        <section>
            <div className='text-center'>
                <h1>Path Finder</h1>
                <div className='mt-3 text-lg'>
                    <p><b> Status: </b> { status }</p>
                    <p><b> Min Radius Achieved: </b> { minRadiusUsed }</p>
                    <p><b> Computation Time: </b> { computeTime }</p>
                </div>
            </div>
            <PathContext.Provider value={{ pathData, pathParameters, setPathParameters }}>
                <div className='mt-5'>
                        <VisualiserControls
                            handleClick={handleClick}
                            resetOnClick={resetOnClick}
                            submitted={submitted}
                        />
                        <div>
                            {errorData !== null && (<ErrorWrapper message={errorData ? errorData : "No data received from API"} />)}
                        </div>
                        <Visualiser />
                </div>
            </PathContext.Provider>
        </section>
    );
}