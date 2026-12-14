export type Role = "EMPLOYEE" | "MANAGER" | "ADMIN";

export interface Employee {
    id: number;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    role: Role;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    password: string;
}