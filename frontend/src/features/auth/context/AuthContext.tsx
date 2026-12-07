import { createContext, useContext, useState, type ReactNode } from "react";
import { getCurrentEmployee, loginRequest } from "../api/authApi";
import type { Employee, LoginCredentials } from "../types";

interface AuthContextType {
    employee: Employee | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

export function AuthProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [token, setToken] = useState<string | null>(null);

    const isAuthenticated = employee !== null && token !== null;

    async function login(credentials: LoginCredentials): Promise<void> {

        const accessToken = await loginRequest(credentials);

        const currentEmployee = await getCurrentEmployee(accessToken);

        setToken(accessToken);
        setEmployee(currentEmployee);
    }

    function logout(): void {
        setToken(null);
        setEmployee(null);
    }

    return(
        <AuthContext.Provider
            value={{
                employee,
                token,
                isAuthenticated,
                login,
                logout,
            }}
    >
        {children}
    </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }

    return context;
}