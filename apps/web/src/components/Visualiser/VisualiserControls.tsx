import {VisualiserDataFields} from "./VisualiserDataFields";

export function VisualiserControls ({handleClick, resetOnClick, submitted} :{
    handleClick: () => Promise<void>,
    resetOnClick: () => void,
    submitted: boolean
}) {

    return (
        <div>
            <VisualiserDataFields />
            <div className='flex gap-5 my-4'>
                <button className='disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer'
                        onClick={handleClick}
                        disabled={submitted}
                >
                    Submit Data
                </button>
                <button className='cursor-pointer'
                        onClick={resetOnClick}
                >
                    Reset Data
                </button>
            </div>
        </div>
    )
}