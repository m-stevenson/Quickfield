import { createContext, useContext, useState, type ReactNode } from "react";
import { getCurrentEmployee, loginRequest } from "../api/authApi";
import type { Employee, LoginCredentials } from "../types";
import type { Role } from "../types";

interface AuthContextType {
    employee: Employee | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => void;

    // Development preview options
    enterPreview: () => void;
    setPreviewRole: (role: Role) => void;
    isPreviewMode: boolean;
}

// Development employee
const previewEmployee: Employee = {
    id: -1,
    firstName: "Jorjor",
    lastName: "Employee",
    email: "demo@test.ca",
    phone: "555-000-0000",
    role: "EMPLOYEE",
};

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

    // Development preview settings
    const [isPreviewMode, setIsPreviewMode] = useState(false);

    const isAuthenticated = 
    isPreviewMode || (employee !== null && token !== null);

    function enterPreview() {
        if(!import.meta.env.DEV) return;

        setToken(null);
        setEmployee(previewEmployee);
        setIsPreviewMode(true);
    }

    function setPreviewRole(role: Role) {
        if(!import.meta.env.DEV || !isPreviewMode) return;

        setEmployee(current => current ? {...current, role} : current);
    }

    async function login(credentials: LoginCredentials): Promise<void> {

        const accessToken = await loginRequest(credentials);

        const currentEmployee = await getCurrentEmployee(accessToken);

        setIsPreviewMode(false);

        setToken(accessToken);
        setEmployee(currentEmployee);
    }

    function logout(): void {
        setIsPreviewMode(false);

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

                isPreviewMode,
                enterPreview,
                setPreviewRole,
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