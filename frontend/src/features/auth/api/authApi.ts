import { apiRequest } from "../../../api/client";
import type { Employee, LoginRequest, RegisterRequest } from "../types";

interface LoginResponse {
    token: string;
}

export async function loginRequest(
    credentials: LoginRequest
): Promise<string> {
    
    const response = await apiRequest<LoginResponse>(
        "auth/login",
        {
            method: "POST",
            body: JSON.stringify(credentials),
        }
    );

    return response.token;
}

export async function registerRequest(
    credentials: RegisterRequest
): Promise<string> {
    
    const response = await apiRequest<LoginResponse>(
        "auth/register",
        {
            method: "POST",
            body: JSON.stringify(credentials),
        }
    );

    return response.token;
}

export function getCurrentEmployee(token: string) {
    return apiRequest<Employee>(
        "employees/me",
        {},
        token
    );
}