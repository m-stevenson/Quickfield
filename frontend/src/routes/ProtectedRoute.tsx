import { useAuth } from "../features/auth/context/AuthContext";
import type { Role } from "../features/auth/types";
import { Navigate, Outlet } from "react-router";

interface ProtectedRouteProps {
    allowedRoles?: Role[];
}

export default function ProtectedRoute({
    allowedRoles,
}: ProtectedRouteProps) {
    const { employee, isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    if (allowedRoles && !allowedRoles.includes(employee!.role)) {
        return <Navigate to="/unauthorized" replace />
    }

    return <Outlet />;
}