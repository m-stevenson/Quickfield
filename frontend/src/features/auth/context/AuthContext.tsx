import { createContext, useContext, useState, type ReactNode } from "react";
import { getCurrentEmployee, loginRequest, registerRequest } from "../api/authApi";
import type { Employee, LoginRequest, RegisterRequest } from "../types";
import type { Role } from "../types";
import { IS_DEMO_MODE } from "../../../config/environment";

interface AuthContextType {
  employee: Employee | null;
  token: string | null;
  isAuthenticated: boolean;
  register: (request: RegisterRequest) => Promise<void>;
  login: (request: LoginRequest) => Promise<void>;
  logout: () => void;

  // Development preview options
  enterPreview: (role: Role) => void;
  setPreviewRole: (role: Role) => void;
  isPreviewMode: boolean;
}

// Development employee
const previewEmployee: Employee = {
  id: -1,
  firstName: "Bob",
  lastName: "Smith",
  email: "demo@test.ca",
  phone: "555-000-0000",
  role: "EMPLOYEE",
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Development preview settings
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const isAuthenticated =
    isPreviewMode || (employee !== null && token !== null);

  function enterPreview(role: Role) {
    if (!import.meta.env.DEV && !IS_DEMO_MODE) return;

    setToken(null);
    setEmployee({ ...previewEmployee, role });
    setIsPreviewMode(true);
  }

  function setPreviewRole(role: Role) {
    if ((!import.meta.env.DEV && !IS_DEMO_MODE) || !isPreviewMode) return;

    setEmployee((current) => (current ? { ...current, role } : current));
  }

  async function login(request: LoginRequest): Promise<void> {
    if (IS_DEMO_MODE) {
      throw new Error("Login is disabled in demo mode");
    }

    const accessToken = await loginRequest(request);

    const currentEmployee = await getCurrentEmployee(accessToken);

    setIsPreviewMode(false);

    setToken(accessToken);
    setEmployee(currentEmployee);
  }

  async function register(request: RegisterRequest): Promise<void> {
    if (IS_DEMO_MODE) {
      throw new Error("Registration is disabled in demo mode");
    }

    const accessToken = await registerRequest(request);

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

  return (
    <AuthContext.Provider
      value={{
        employee,
        token,
        isAuthenticated,
        register,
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

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
