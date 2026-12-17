import { useState } from "react";
import { useMyOrders } from "../hooks/useMyOrders";
import OrderCard from "../components/OrderCard";
import { ClipboardList, ChevronLeft, ChevronRight } from "lucide-react";
import type { Order } from "../types";
import OrderDetailsModal from "../components/OrderDetailsModal";

export default function MyOrdersPage() {
  const [page, setPage] = useState(0);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data, isPending, isError, error } = useMyOrders(page);

  if (isPending) {
    return (
      <div className="p-6 text-center text-sm text-gray-500">
        Loading your orders...
      </div>
    );
  }

  if (isError) {
    return (
      <p className="wrap-break-word text-sm text-red-600">
        Unable to load orders: {error.message}
      </p>
    );
  }

  const orders = data.content;

  return (
    <div className="min-w-0 space-y-4 sm:space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl text-center lg:text-left mt-2 lg:mt-0">
          My Work Orders
        </h1>
      </div>

      {/* Orders */}
      {orders.length === 0 ? (
        <div
          className="flex flex-col items-center gap-3
                     border border-gray-200 bg-white
                     p-6 text-center sm:p-8"
        >
          <ClipboardList size={32} className="text-gray-400" />

          <p className="text-sm text-gray-600 sm:text-base">
            You don't have any assigned orders
          </p>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 gap-3
                     md:grid-cols-2 lg:grid-cols-1
                     xl:grid-cols-2 xl:gap-4"
        >
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onViewOrder={setSelectedOrder}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      <div
        className="flex flex-wrap items-center justify-center
                   gap-2 sm:gap-6"
      >
        <button
          type="button"
          aria-label="Previous page"
          className="flex min-h-11 items-center gap-1
                     rounded-md px-2 text-sm text-gray-500
                     hover:bg-gray-100 disabled:opacity-40
                     sm:px-3"
          disabled={page === 0}
          onClick={() => setPage((previous) => Math.max(0, previous - 1))}
        >
          <ChevronLeft size={20} />

          <span className="hidden sm:inline">Previous</span>
        </button>

        <span className="whitespace-nowrap text-sm text-gray-500">
          Page {data.number + 1} of {Math.max(data.totalPages, 1)}
        </span>

        <button
          type="button"
          aria-label="Next page"
          className="flex min-h-11 items-center gap-1
                     rounded-md px-2 text-sm text-gray-500
                     hover:bg-gray-100 disabled:opacity-40
                     sm:px-3"
          disabled={page + 1 >= data.totalPages}
          onClick={() => setPage((previous) => previous + 1)}
        >
          <span className="hidden sm:inline">Next</span>

          <ChevronRight size={20} />
        </button>
      </div>

      {selectedOrder && (
        <OrderDetailsModal
          key={selectedOrder.id}
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
