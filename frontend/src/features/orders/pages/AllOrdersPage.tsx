import { useState } from "react";
import { ClipboardList, ChevronLeft, ChevronRight, Plus } from "lucide-react";

import { useAuth } from "../../auth/context/AuthContext";
import { useAllOrders } from "../hooks/useAllOrders";
import OrdersTable from "../components/OrdersTable";
import OrderFilters from "../components/OrderFilters";
import CreateOrderModal from "../components/CreateOrderModal";
import OrderDetailsModal from "../components/OrderDetailsModal";

import type { Order, OrderState } from "../types";

export default function AllOrdersPage() {
  const { employee } = useAuth();

  const [page, setPage] = useState(0);

  const [state, setState] = useState<OrderState | undefined>(undefined);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const pageSize = 10;

  const { data, isLoading, isError, refetch } = useAllOrders(
    page,
    pageSize,
    state,
  );

  function handleStateChange(newState: OrderState | undefined) {
    setState(newState);
    setPage(0);
    setSelectedOrder(null);
  }

  if (employee?.role !== "MANAGER" && employee?.role !== "ADMIN") {
    return <p>You do not have access to this page.</p>;
  }

  const firstResult =
    data && data.content.length > 0 ? data.number * data.size + 1 : 0;

  const lastResult =
    data && data.content.length > 0
      ? data.number * data.size + data.content.length
      : 0;

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl text-center lg:text-left mt-2 lg:mt-0">
          All Orders
        </h1>
      </div>

      {/* Order count and action */}
      <div
        className="flex flex-col gap-3
                   sm:flex-row sm:items-start
                   sm:justify-between"
      >
        {/* Order count */}
        <div
          className="w-full border border-gray-200
                     bg-white p-4 sm:max-w-xs sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-gray-500">
              {state ? "Matching orders" : "Total orders"}
            </p>

            <ClipboardList size={18} className="shrink-0 text-gray-400" />
          </div>

          <p className="mt-2 text-2xl font-semibold sm:text-3xl">
            {data?.totalElements ?? "—"}
          </p>
        </div>

        {/* Create order button */}
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex bg-blue-600 p-2 pr-3 text-white 
          font-semibold sm:w-auto w-full justify-center items-center"
        >
          <Plus size={20} className="mr-1 mt-0.5"/>
          Create Order
        </button>
      </div>

      {/* Orders directory */}
      <section
        className="min-w-0 overflow-hidden
                   border border-gray-200 bg-white"
      >
        {/* Directory header */}
        <div
          className="flex flex-col gap-3 border-b
                     border-gray-200 p-4
                     sm:flex-row sm:items-center
                     sm:justify-between sm:px-6"
        >
          <h2 className="font-semibold">Order directory</h2>

          <OrderFilters state={state} onStateChange={handleStateChange} />
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="p-6 text-center text-sm text-gray-500 sm:p-8">
            Loading orders...
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div
            className="flex flex-col items-center
                       gap-3 p-6 text-center sm:p-8"
          >
            <p className="text-sm text-red-600">Unable to retrieve orders.</p>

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
            <ClipboardList size={32} />

            <p className="font-medium">No orders found</p>

            <p className="text-sm">
              {state
                ? "No orders match the selected status."
                : "New customer orders will appear here."}
            </p>

            {state && (
              <button
                type="button"
                onClick={() => handleStateChange(undefined)}
                className="mt-2 min-h-11 px-3 text-sm
                           font-medium text-blue-600
                           hover:text-blue-700"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Responsive order directory */}
        {!isError && data && data.content.length > 0 && (
          <OrdersTable orders={data.content} onViewOrder={setSelectedOrder} />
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
                disabled={page === 0}
                onClick={() => {
                  setPage((previous) => Math.max(0, previous - 1));
                  setSelectedOrder(null);
                }}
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
                disabled={page + 1 >= data.totalPages}
                onClick={() => {
                  setPage((previous) => previous + 1);
                  setSelectedOrder(null);
                }}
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

      {/* Selected order details */}
      {selectedOrder && (
        <OrderDetailsModal
          key={selectedOrder.id}
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}

      {/* Create order modal */}
      {isModalOpen && (
        <CreateOrderModal onClose={() => setIsModalOpen(false)} />
      )}
    </div>
  );
}
