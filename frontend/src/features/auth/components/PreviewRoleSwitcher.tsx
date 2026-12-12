import { useAuth } from "../context/AuthContext";
import type { Role } from "../types";
import { ChevronDown } from "lucide-react";
import { IS_DEMO_MODE } from "../../../config/environment";

const roles: Role[] = ["EMPLOYEE", "MANAGER", "ADMIN"];

export default function PreviewRoleSwitcher() {
  const { employee, isPreviewMode, setPreviewRole } = useAuth();

  if (!IS_DEMO_MODE || !isPreviewMode) {
    return null;
  }

  return (
    <div className="flex mt-2">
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
  );
}
