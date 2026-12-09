import { useAuth } from "../context/AuthContext";
import type { Role } from "../types";
import { ChevronDown } from "lucide-react";
const roles: Role[] = ["EMPLOYEE", "MANAGER", "ADMIN"];

export default function PreviewRoleSwitcher() {
  const { employee, isPreviewMode, setPreviewRole } = useAuth();

  if (!import.meta.env.DEV || !isPreviewMode) {
    return null;
  }

  return (
    <div className="flex mt-2">
      <div className="flex items-center gap-3 rounded-md border border-dashed border-blue-400 bg-blue-50 px-4 py-2">
        <span className="text-xs font-medium text-blue-700">Select role</span>

        <div className="relative inline-block">
          <select
            aria-label="Preview role"
            value={employee?.role ?? "EMPLOYEE"}
            onChange={(event) => setPreviewRole(event.target.value as Role)}
            className="appearance-none rounded border border-gray-300 bg-white text-sm p-2 pr-7"
          >
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute pointer-events-none right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"/>
        </div>
      </div>
    </div>
  );
}
