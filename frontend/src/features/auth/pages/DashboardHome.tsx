import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function DashboardHome() {
    const {employee} = useAuth();

    switch(employee?.role) {
        case "ADMIN":
        case "MANAGER":
            return <Navigate to="/dashboard/orders" replace />;

        case "EMPLOYEE":
            return <Navigate to="/dashboard/my-orders" replace />;

        default:
            return null;
    }
}