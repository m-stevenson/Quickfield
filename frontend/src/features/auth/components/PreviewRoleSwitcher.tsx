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
    <div className="mt-2 px-3 pb-2">
      <label
        className="mb-1.5 block text-xs font-medium text-gray-500"
      >
        Preview role
      </label>

      <div className="relative w-full">
        <select
          aria-label="Preview role"
          value={employee?.role ?? "EMPLOYEE"}
          onChange={(event) =>
            setPreviewRole(event.target.value as Role)
          }
          className="min-h-11 w-full cursor-pointer appearance-none
                     rounded border border-gray-300 bg-white
                     py-2 pl-3 pr-9 text-base
                     outline-none focus:border-blue-500
                     sm:text-sm"
        >
          {roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>

        <ChevronDown
          className="pointer-events-none absolute right-3
                     top-1/2 size-4 -translate-y-1/2
                     text-gray-500"
        />
      </div>
    </div>
  );
}