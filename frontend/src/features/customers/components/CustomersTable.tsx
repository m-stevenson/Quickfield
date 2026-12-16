import {
  ChevronRight,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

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
    <>
      {/* Desktop table */}
      <div className="hidden w-full overflow-x-auto xl:block">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr className="text-gray-500">
              <th scope="col" className="px-6 py-3 font-medium">
                Customer
              </th>

              <th scope="col" className="px-6 py-3 font-medium">
                Email address
              </th>

              <th scope="col" className="px-6 py-3 font-medium">
                Phone number
              </th>

              <th scope="col" className="px-6 py-3 font-medium">
                Address
              </th>

              <th scope="col" className="px-6 py-3">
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
                {/* Customer name */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex size-9 shrink-0
                                 items-center justify-center
                                 rounded-full bg-blue-50
                                 font-medium text-blue-600"
                    >
                      {customer.firstName[0]}
                      {customer.lastName[0]}
                    </div>

                    <div className="min-w-0">
                      <p className="wrap-break-word font-medium text-gray-900">
                        {customer.firstName} {customer.lastName}
                      </p>

                      <p className="text-xs text-gray-400">
                        Customer #{customer.id}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Email */}
                <td className="px-6 py-4 text-gray-600">
                  <p className="break-all">
                    {customer.email}
                  </p>
                </td>

                {/* Phone */}
                <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                  {customer.phone}
                </td>

                {/* Address */}
                <td className="px-6 py-4 text-gray-600">
                  <p className="max-w-xs wrap-break-word">
                    {customer.address}
                  </p>
                </td>

                {/* Actions */}
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    aria-label={`View ${customer.firstName} ${customer.lastName}`}
                    onClick={() => onViewCustomer(customer)}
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
        {customers.map((customer) => (
          <article
            key={customer.id}
            className="flex min-w-0 flex-col
                       border border-gray-200 bg-white"
          >
            <div className="flex flex-1 flex-col gap-3 p-4">
              {/* Customer profile */}
              <div className="flex items-center gap-3">
                <div
                  className="flex size-11 shrink-0
                             items-center justify-center
                             rounded-full bg-blue-50
                             font-semibold text-blue-600"
                >
                  {customer.firstName[0]}
                  {customer.lastName[0]}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="wrap-break-word font-semibold text-gray-900">
                    {customer.firstName} {customer.lastName}
                  </h3>

                  <p className="mt-0.5 text-xs text-gray-400">
                    Customer #{customer.id}
                  </p>
                </div>
              </div>

              {/* Contact information */}
              <div className="flex flex-col gap-3 border-t border-gray-100 pt-3">
                <div className="flex items-start gap-2">
                  <Mail
                    size={16}
                    className="mt-0.5 shrink-0 text-gray-400"
                  />

                  <p className="min-w-0 break-all text-sm text-gray-600">
                    {customer.email}
                  </p>
                </div>

                <div className="flex items-start gap-2">
                  <Phone
                    size={16}
                    className="mt-0.5 shrink-0 text-gray-400"
                  />

                  <p className="min-w-0 wrap-break-word text-sm text-gray-600">
                    {customer.phone || "Not provided"}
                  </p>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin
                    size={16}
                    className="mt-0.5 shrink-0 text-gray-400"
                  />

                  <p className="min-w-0 wrap-break-word text-sm text-gray-600">
                    {customer.address || "Not provided"}
                  </p>
                </div>
              </div>
            </div>

            {/* View customer action */}
            <button
              type="button"
              aria-label={`View ${customer.firstName} ${customer.lastName}`}
              onClick={() => onViewCustomer(customer)}
              className="flex min-h-11 w-full items-center
                         justify-between border-t border-gray-100
                         px-4 py-3 text-sm font-medium
                         text-blue-600 hover:bg-blue-50"
            >
              View customer
              <ChevronRight size={18} />
            </button>
          </article>
        ))}
      </div>
    </>
  );
}