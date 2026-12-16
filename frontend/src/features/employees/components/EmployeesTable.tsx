import { ChevronRight, Mail, Phone } from "lucide-react";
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
    <>
      {/* Desktop table */}
      <div className="hidden w-full overflow-x-auto xl:block">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr className="text-gray-500">
              <th scope="col" className="px-6 py-3 font-medium">
                Employee
              </th>

              <th scope="col" className="px-6 py-3 font-medium">
                Email address
              </th>

              <th scope="col" className="px-6 py-3 font-medium">
                Phone number
              </th>

              <th scope="col" className="px-6 py-3 font-medium">
                Role
              </th>

              <th scope="col" className="px-6 py-3">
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
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex size-9 shrink-0
                                 items-center justify-center
                                 rounded-full bg-blue-50
                                 font-medium text-blue-600"
                    >
                      {employee.firstName[0]}
                      {employee.lastName[0]}
                    </div>

                    <div className="min-w-0">
                      <p className="wrap-break-word font-medium text-gray-900">
                        {employee.firstName} {employee.lastName}
                      </p>

                      <p className="text-xs text-gray-400">
                        Employee #{employee.id}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Email */}
                <td className="px-6 py-4 text-gray-600">
                  <p className="break-all">
                    {employee.email}
                  </p>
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
                    className="inline-flex size-11 items-center
                               justify-center rounded-md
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

      {/* Mobile and tablet cards */}
      <div
        className="grid grid-cols-1 gap-3 bg-gray-50 p-3
                   sm:grid-cols-2 sm:p-4 xl:hidden"
      >
        {employees.map((employee) => (
          <article
            key={employee.id}
            className="flex min-w-0 flex-col
                       border border-gray-200 bg-white"
          >
            <div className="flex flex-1 flex-col gap-3 p-4">
              {/* Employee profile */}
              <div className="flex items-center gap-3">
                <div
                  className="flex size-11 shrink-0
                             items-center justify-center
                             rounded-full bg-blue-50
                             font-semibold text-blue-600"
                >
                  {employee.firstName[0]}
                  {employee.lastName[0]}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="wrap-break-word font-semibold text-gray-900">
                    {employee.firstName} {employee.lastName}
                  </h3>

                  <p className="mt-0.5 text-xs text-gray-400">
                    Employee #{employee.id}
                  </p>
                </div>
              </div>

              {/* Employee role */}
              <div className="self-start">
                <EmployeeRoleBadge role={employee.role} />
              </div>

              {/* Contact information */}
              <div className="flex flex-col gap-3 border-t border-gray-100 pt-3">
                <div className="flex items-start gap-2">
                  <Mail
                    size={16}
                    className="mt-0.5 shrink-0 text-gray-400"
                  />

                  <p className="min-w-0 break-all text-sm text-gray-600">
                    {employee.email}
                  </p>
                </div>

                <div className="flex items-start gap-2">
                  <Phone
                    size={16}
                    className="mt-0.5 shrink-0 text-gray-400"
                  />

                  <p className="min-w-0 wrap-break-word text-sm text-gray-600">
                    {employee.phone || "Not provided"}
                  </p>
                </div>
              </div>
            </div>

            {/* View employee action */}
            <button
              type="button"
              aria-label={`View ${employee.firstName} ${employee.lastName}`}
              onClick={() => onViewEmployee(employee)}
              className="flex min-h-11 w-full items-center
                         justify-between border-t border-gray-100
                         px-4 py-3 text-sm font-medium
                         text-blue-600 hover:bg-blue-50"
            >
              View employee
              <ChevronRight size={18} />
            </button>
          </article>
        ))}
      </div>
    </>
  );
}