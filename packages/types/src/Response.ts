export interface ErrorApiResponse {
    message: string,
}

export interface ResponseObject<DataObject = null> {
    data: DataObject | null,
    status: number,
    error: ErrorApiResponse | null
}