import { ChevronRight } from "lucide-react";
import type { Employee } from "../types";
import EmployeeRoleBadge from "./EmployeeRoleBadge";

interface EmployeesTableProps {
  employees: Employee[];
  onViewEmployee: (employee: Employee) => void;
}

export default function EmployeesTable({
  employees,
  onViewEmployee,
}: EmployeesTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr className="text-gray-500">
            <th className="px-6 py-3 font-medium">Employee</th>

            <th className="px-6 py-3 font-medium">Email address</th>

            <th className="px-6 py-3 font-medium">Phone number</th>

            <th className="px-6 py-3 font-medium">Role</th>

            <th className="px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {employees.map((employee) => (
            <tr
              key={employee.id}
              className="transition-colors hover:bg-gray-50"
            >
              {/* Employee name */}
              <td className="whitespace-nowrap px-6 py-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0
                                  items-center justify-center
                                  rounded-full bg-blue-50
                                  font-medium text-blue-600"
                  >
                    {employee.firstName[0]}
                    {employee.lastName[0]}
                  </div>

                  <div>
                    <p className="font-medium text-gray-900">
                      {employee.firstName} {employee.lastName}
                    </p>

                    <p className="text-xs text-gray-400">
                      Employee #{employee.id}
                    </p>
                  </div>
                </div>
              </td>

              {/* Email */}
              <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                {employee.email}
              </td>

              {/* Phone */}
              <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                {employee.phone || "—"}
              </td>

              {/* Role */}
              <td className="px-6 py-4">
                <EmployeeRoleBadge role={employee.role} />
              </td>

              {/* Actions */}
              <td className="px-6 py-4 text-right">
                <button
                  type="button"
                  aria-label={`View ${employee.firstName} ${employee.lastName}`}
                  onClick={() => onViewEmployee(employee)}
                  className="cursor-pointer p-2
                             text-gray-400 hover:bg-gray-100
                             hover:text-gray-700"
                >
                  <ChevronRight size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
