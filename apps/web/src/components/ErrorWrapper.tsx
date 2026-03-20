export function ErrorWrapper({ message }: { message: string }) {
    return (
        <div className="flex items-center justify-center my-4">
            <div className="bg-red-50 border border-red-500 rounded-lg py-5 w-full text-center shadow-lg">
                <h2 className="text-lg font-semibold text-red-700 mb-2">Error Occurred</h2>
                <p className="text-red-600 mt-2 font-bold">{ message }</p>
            </div>
        </div>
    );
}