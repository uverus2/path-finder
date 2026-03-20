export function ErrorWrapper({ message }: { message: string }) {
    return (
        <div className="fixed inset-0 flex items-center justify-center">
            <div className="bg-red-50 border border-red-500 rounded-lg p-10 max-w-md text-center shadow-lg">
                <h1 className="text-xl font-semibold text-red-700 mb-2">Error Occurred</h1>
                <p className="text-red-600 mt-5 font-bold">{message}</p>
            </div>
        </div>
    );
}