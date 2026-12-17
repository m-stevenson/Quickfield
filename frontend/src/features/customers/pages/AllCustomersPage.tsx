import { useState } from "react";
import { ChevronLeft, ChevronRight, Users, Plus } from "lucide-react";

import { useAuth } from "../../auth/context/AuthContext";
import { useCustomers } from "../hooks/useCustomers";
import CustomersTable from "../components/CustomersTable";
import CustomerDetailsModal from "../components/CustomerDetailsModal";
import CreateCustomerModal from "../components/CreateCustomerModal";

import type { CustomerResponse } from "../types";

export default function CustomersPage() {
  const { employee } = useAuth();

  const [page, setPage] = useState(0);

  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerResponse | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const pageSize = 10;

  const {
    data,
    isLoading,
    isError,
    isPlaceholderData,
    refetch,
  } = useCustomers(page, pageSize);

  if (employee?.role !== "ADMIN") {
    return <p>You do not have access to this page</p>;
  }

  const firstResult =
    data && data.content.length > 0
      ? data.number * pageSize + 1
      : 0;

  const lastResult =
    data && data.content.length > 0
      ? data.number * pageSize + data.content.length
      : 0;

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl text-center lg:text-left mt-2 lg:mt-0">
          Customers
        </h1>
      </div>

      {/* Customer count and action */}
      <div
        className="flex flex-col gap-3
                   sm:flex-row sm:items-start
                   sm:justify-between"
      >
        {/* Customer count */}
        <div
          className="w-full border border-gray-200
                     bg-white p-4 sm:max-w-xs sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-gray-500">
              Total customers
            </p>

            <Users size={18} className="shrink-0 text-gray-400" />
          </div>

          <p className="mt-2 text-2xl font-semibold sm:text-3xl">
            {data?.totalElements ?? "—"}
          </p>
        </div>

        {/* Create Customer button */}
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex bg-blue-600 p-2 pr-3 text-white 
          font-semibold sm:w-auto w-full justify-center items-center"
        >
          <Plus size={20} className="mr-1 mt-0.5"/>
          Add Customer
        </button>
      </div>

      {/* Customer directory */}
      <section
        className="min-w-0 overflow-hidden
                   border border-gray-200 bg-white"
      >
        {/* Directory heading */}
        <div
          className="flex flex-wrap items-center justify-between
                     gap-2 border-b border-gray-200
                     p-4 sm:px-6"
        >
          <h2 className="font-semibold">
            Customer directory
          </h2>

          <span className="text-sm text-gray-500">
            {data?.totalElements ?? "—"} customers
          </span>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="p-6 text-center text-sm text-gray-500 sm:p-8">
            Loading customers...
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div
            className="flex flex-col items-center
                       gap-3 p-6 text-center sm:p-8"
          >
            <p className="text-sm text-red-600">
              Unable to retrieve customers.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="min-h-11 border border-gray-300
                         px-4 py-2 text-sm hover:bg-gray-50"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && data?.content.length === 0 && (
          <div
            className="flex flex-col items-center
                       gap-2 p-6 text-center text-gray-500
                       sm:p-12"
          >
            <Users size={32} />

            <p className="font-medium">
              No customers found
            </p>
          </div>
        )}

        {/* Responsive customer directory */}
        {!isError && data && data.content.length > 0 && (
          <CustomersTable
            customers={data.content}
            onViewCustomer={setSelectedCustomer}
          />
        )}

        {/* Pagination */}
        {!isError && data && data.totalElements > 0 && (
          <div
            className="flex flex-col items-center gap-3
                       border-t border-gray-200 p-4
                       sm:flex-row sm:justify-between sm:px-6"
          >
            <p className="text-center text-sm text-gray-500 sm:text-left">
              Showing {firstResult}–{lastResult} of {data.totalElements}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page === 0 || isPlaceholderData}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="flex size-11 items-center
                           justify-center border border-gray-200
                           hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="whitespace-nowrap text-sm text-gray-600">
                Page {data.number + 1} of {data.totalPages}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={
                  isPlaceholderData ||
                  page + 1 >= data.totalPages
                }
                onClick={() => setPage((p) => p + 1)}
                className="flex size-11 items-center
                           justify-center border border-gray-200
                           hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Customer details modal */}
      {selectedCustomer && (
        <CustomerDetailsModal
          key={selectedCustomer.id}
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}

      {/* Create customer modal */}
      {isModalOpen && (
        <CreateCustomerModal
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}