import { IS_DEMO_MODE, API_URL } from "../config/environment";

export class ApiError extends Error {
    status: number;
    
    constructor(
        status: number,
        message: string
    ) {
        super(message);
        this.status = status;
        this.name = "ApiError"
    }
}

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    token?: string
): Promise<T> {

    // Ensure backend requests do not go through in demo mode
    if(IS_DEMO_MODE) {
        throw new Error("Backend requests are disabled in demo mode");
    }

    const headers = new Headers(options.headers);

    if (options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`${API_URL}/${path}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        throw new ApiError(
            response.status,
            `API request failed: ${response.status}`
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}