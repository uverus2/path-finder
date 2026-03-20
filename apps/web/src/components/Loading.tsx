export function Loading() {
    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
            <p className="text-gray-600 text-lg">Loading...</p>
        </div>
    )
}