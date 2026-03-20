import {ChangeEvent} from "react";
import {PathDataContextInterface} from "../../types/PathFinder";
import {usePathContext} from "../../context/pathDataContext";

export function VisualiserDataFields() {
    const { pathParameters, setPathParameters }: PathDataContextInterface = usePathContext();

    const addPreferredRadius = (event: ChangeEvent<HTMLInputElement>) => {
        const value: string = event.target.value,
            regex: RegExp = /^\d*\.?\d{0,2}$/;

        if (value === '' || regex.test(value)) {
            let numericValue: number = parseFloat(value);

            if (isNaN(numericValue)) numericValue = 0;

            if (numericValue > 100) {
                numericValue = 100;
            }

            setPathParameters((prev) => ({
                ...prev,
                preferredRadius: Number(numericValue.toFixed(2))
            }))
        }
    }

    return (
        <>
            <div className='flex flex-col gap-2'>
                <label className='font-bold' htmlFor="preferredRadius">Preferred Radius:</label>
                <input id='preferredRadius'
                       className="border p-2 rounded max-w-1/3"
                       value={pathParameters?.preferredRadius}
                       type='number'
                       min="0"
                       max="100"
                       step="0.1"
                       onChange={(event) => addPreferredRadius(event)}
                />
            </div>
            <div className='flex flex-col gap-2 mt-4'>
                <label className='font-bold' htmlFor="startPoint">Start Point</label>
                <input id='startPoint'
                       className="border p-2 rounded max-w-2/3 opacity-60 cursor-not-allowed"
                       value={pathParameters?.startPoint ? JSON.stringify(pathParameters.startPoint.join(', ')) : 'Not Set'}
                       type='text'
                       readOnly
                />
            </div>
            <div className='flex flex-col gap-2 mt-4'>
                <label className='font-bold' htmlFor="endPoint">End Point</label>
                <input id='endPoint'
                       className="border p-2 rounded max-w-2/3 opacity-60 cursor-not-allowed"
                       value={pathParameters.endPoint ? JSON.stringify(pathParameters.endPoint.join(', ')) : 'Not Set'}
                       type='text'
                       readOnly
                />
            </div>
        </>
    );
}