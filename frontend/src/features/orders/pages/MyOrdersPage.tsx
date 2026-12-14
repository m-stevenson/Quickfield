import { useState } from "react";
import { useMyOrders } from "../hooks/useMyOrders";
import OrderCard from "../components/OrderCard";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function MyOrdersPage() {
  const [page, setPage] = useState(0);

  const { data, isPending, isError, error } = useMyOrders(page);

  if (isPending) {
    return <p>Loading your orders...</p>;
  }

  if (isError) {
    return (
      <p className="text-red-600">Unable to load orders: {error.message}</p>
    );
  }

  const orders = data.content;

  return (
    <div className="space-y-2">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">My Work Orders</h1>
      </div>

      {orders.length === 0 ? (
        <div className="border border-gray-300 bg-white p-8 text-center">
          <p className="text-gray-600">You don't have any assigned orders</p>
        </div>
      ) : (
        <div className="grid gap-2 lg:grid-cols-2">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}

      <div className="flex items-center justify-center gap-6 mt-4">
        <button
          className="flex text-gray-500"
          disabled={page === 0}
          onClick={() => setPage((p) => p - 1)}
        >
          <ChevronLeft />
          Previous
        </button>

        <span className="text-sm text-gray-500">
          Page {data.number + 1} of {Math.max(data.totalPages, 1)}
        </span>

        <button
        className="flex text-gray-500"
          disabled={page + 1 >= data.totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
