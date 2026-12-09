import { useAuth } from "../../features/auth/context/AuthContext";
import PreviewRoleSwitcher from "../../features/auth/components/PreviewRoleSwitcher";

export default function Header() {
  const { employee, logout } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-semibold">Welcome {employee?.firstName}</h1>

      <PreviewRoleSwitcher/>

      <p>Role: {employee?.role}</p>

      <button className="mt-4 rounded bg-gray-200 px-4 py-2" onClick={logout}>
        Logout
      </button>
    </div>
  );
}
