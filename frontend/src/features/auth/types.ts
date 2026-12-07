export type Role = "EMPLOYEE" | "MANAGER" | "ADMIN";

export interface Employee {
    id: number;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    role: Role;
}

export interface LoginCredentials {
    email: string;
    password: string;
}