import { Routes, Route } from "react-router";
import LoginPage from "../features/auth/pages/LoginPage";
import { useAuth } from "../features/auth/context/AuthContext";
import { Navigate } from "react-router";
import ProtectedRoute from "./ProtectedRoute";
import AppLayout from "../components/layout/AppLayout";
import DashboardHome from "../features/auth/pages/DashboardHome";
import MyOrdersPage from "../features/orders/pages/MyOrdersPage";
import AllOrdersPage from "../features/orders/pages/AllOrdersPage";
import AllEmployeesPage from "../features/employees/pages/AllEmployeesPage";
import AllCustomersPage from "../features/customers/pages/AllCustomersPage";
import SettingsPage from "../features/settings/pages/SettingsPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import { IS_DEMO_MODE } from "../config/environment";

export default function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
        }
      />

      <Route
        path="/register"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : IS_DEMO_MODE ? (
            <Navigate to="/login" replace />
          ) : (
            <RegisterPage />
          )
        }
      />

      {/* Authenticated routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<AppLayout />}>
          <Route index element={<DashboardHome />} />

          <Route path="my-orders" element={<MyOrdersPage />} />

          {/* Manager + Admin routes */}
          <Route
            element={<ProtectedRoute allowedRoles={["MANAGER", "ADMIN"]} />}
          >
            <Route path="orders" element={<AllOrdersPage />} />
            <Route path="employees" element={<AllEmployeesPage />} />
          </Route>

          {/* Admin routes */}
          <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
            <Route path="customers" element={<AllCustomersPage />} />
          </Route>

          <Route path="settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
