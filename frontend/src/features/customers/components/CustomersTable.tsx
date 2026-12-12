import { ChevronRight } from "lucide-react";
import type { CustomerResponse } from "../types";

interface CustomersTableProps {
  customers: CustomerResponse[];
  onViewCustomer: (customer: CustomerResponse) => void;
}

export default function CustomersTable({
  customers,
  onViewCustomer,
}: CustomersTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr className="font-medium text-gray-500">
            <th className="px-6 py-3">Customer</th>
            <th className="px-6 py-3">Email address</th>
            <th className="px-6 py-3">Phone number</th>
            <th className="px-6 py-3">Address</th>
            <th className="px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {customers.map((customer) => (
            <tr
              key={customer.id}
              className="transition-colors hover:bg-gray-50"
            >
              <td className="whitespace-nowrap px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0
                                  items-center justify-center
                                  rounded-full bg-blue-50
                                  font-medium text-blue-600">
                    {customer.firstName[0]}
                    {customer.lastName[0]}
                  </div>

                  <div>
                    <p className="font-medium text-gray-900">
                      {customer.firstName} {customer.lastName}
                    </p>

                    <p className="text-xs text-gray-400">
                      Customer #{customer.id}
                    </p>
                  </div>
                </div>
              </td>

              <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                {customer.email}
              </td>

              <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                {customer.phone}
              </td>

              <td className="px-6 py-4 text-gray-600">
                {customer.address}
              </td>

              <td className="px-6 py-4 text-right">
                <button
                  type="button"
                  aria-label={`View ${customer.firstName} ${customer.lastName}`}
                  onClick={() => onViewCustomer(customer)}
                  className="cursor-pointer rounded-md p-2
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