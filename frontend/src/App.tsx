import { Routes, Route, Navigate } from "react-router";

import LoginPage from "./features/auth/pages/LoginPage";
import { useAuth } from "./features/auth/context/AuthContext";

function Dashboard() {
  const { employee, logout } = useAuth();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">Welcome {employee?.firstName}</h1>

      <p>Role: {employee?.role}</p>

      <button className="mt-4 rounded bg-gray-200 px-4 py-2" onClick={logout}>
        Logout
      </button>
    </main>
  );
}

function ProtectedDashboard() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Dashboard />;
}

export default function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
        }
      />

      <Route path="/dashboard" element={<ProtectedDashboard />} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
