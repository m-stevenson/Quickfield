import { Routes, Route, Navigate } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import LoginPage from "./features/auth/pages/LoginPage";
import { useAuth } from "./features/auth/context/AuthContext";

function Dashboard() {

  return (
    <main className="p-8">
      <AppLayout />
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
