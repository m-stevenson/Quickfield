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
    <div className="flex flex-col gap-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">All Orders</h1>
      </div>

      <div className="justify-between flex">
        {/* Order count */}
        <div
          className="w-full max-w-xs
                      border border-gray-200 bg-white p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              {state ? "Matching orders" : "Total orders"}
            </p>

            <ClipboardList size={18} className="text-gray-400" />
          </div>

          <p className="mt-2 text-3xl font-semibold">
            {data?.totalElements ?? "—"}
          </p>
        </div>

        {/* Create order button */}
        <div>
          <button className="flex rounded-md bg-blue-600 p-2 pr-3 text-white font-semibold"
          onClick={() => setIsModalOpen(true)}
          >
            <Plus className="mr-1 mt-0.5" size={20} />
            Create Order
          </button>
        </div>
      </div>

      {/* Orders directory */}
      <section
        className="overflow-hidden
                          border border-gray-200 bg-white"
      >
        {/* Table header */}
        <div
          className="flex flex-wrap items-center
                        justify-between gap-3 border-b
                        border-gray-200 px-6 py-4"
        >
          <h2 className="font-semibold">Order directory</h2>

          <OrderFilters state={state} onStateChange={handleStateChange} />
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="p-8 text-center text-sm text-gray-500">
            Loading orders...
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div className="flex flex-col items-center gap-3 p-8">
            <p className="text-sm text-red-600">Unable to retrieve orders.</p>

            <button
              type="button"
              onClick={() => refetch()}
              className="cursor-pointer border
                         border-gray-300 px-3 py-2
                         text-sm hover:bg-gray-50"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && data?.content.length === 0 && (
          <div
            className="flex flex-col items-center
                            gap-2 p-12 text-gray-500"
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
                className="mt-2 cursor-pointer text-sm
                             font-medium text-blue-600
                             hover:text-blue-700"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Orders table */}
        {!isError && data && data.content.length > 0 && (
          <OrdersTable orders={data.content} onViewOrder={setSelectedOrder} />
        )}

        {/* Pagination */}
        {!isError && data && data.totalElements > 0 && (
          <div
            className="flex flex-wrap items-center
                          justify-between gap-3 border-t
                          border-gray-200 px-6 py-4"
          >
            <p className="text-sm text-gray-500">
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
                className="cursor-pointer border
                           border-gray-200 p-2 hover:bg-gray-50
                           disabled:cursor-not-allowed
                           disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="text-sm text-gray-600">
                {data.number + 1} / {data.totalPages}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={page + 1 >= data.totalPages}
                onClick={() => {
                  setPage((previous) => previous + 1);
                  setSelectedOrder(null);
                }}
                className="cursor-pointer border
                           border-gray-200 p-2 hover:bg-gray-50
                           disabled:cursor-not-allowed
                           disabled:opacity-40"
              >
                <ChevronRight size={16} />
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

      {isModalOpen && (
        <CreateOrderModal onClose={() => setIsModalOpen(false)} />
      )}
    </div>
  );
}
