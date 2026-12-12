import type { Role } from "../../auth/types";

const roleStyles: Record<Role, string> = {
  EMPLOYEE: "bg-gray-100 text-gray-700",
  MANAGER: "bg-green-100 text-green-700",
  ADMIN: "bg-red-100 text-red-700",
};

const roleLabels: Record<Role, string> = {
  EMPLOYEE: "Employee",
  MANAGER: "Manager",
  ADMIN: "Admin",
};

interface EmployeeRoleBadgeProps {
  role: Role;
}

export default function EmployeeRoleBadge({ role }: EmployeeRoleBadgeProps) {
  return (
    <span
      className={`inline-flex whitespace-nowrap
                  px-2.5 py-1 text-xs font-medium
                  ${roleStyles[role]}`}
    >
      {roleLabels[role]}
    </span>
  );
}
