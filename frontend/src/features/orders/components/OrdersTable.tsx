import { ChevronRight } from "lucide-react";
import type { Order } from "../types";
import OrderStatusBadge from "./OrderStatusBadge";

interface OrdersTableProps {
  orders: Order[];
  onViewOrder: (order: Order) => void;
}

export default function OrdersTable({
  orders,
  onViewOrder,
}: OrdersTableProps) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden w-full overflow-x-auto xl:block">
        <table className="w-full min-w-190 text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr className="text-gray-500">
              <th scope="col" className="px-6 py-3 font-medium">
                Order
              </th>

              <th scope="col" className="px-6 py-3 font-medium">
                Customer
              </th>

              <th scope="col" className="px-6 py-3 font-medium">
                Assigned to
              </th>

              <th scope="col" className="px-6 py-3 font-medium">
                Status
              </th>

              <th scope="col" className="px-6 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {orders.map((order) => (
              <tr
                key={order.id}
                className="transition-colors hover:bg-gray-50"
              >
                {/* Order information */}
                <td className="px-6 py-4">
                  <p className="wrap-break-word font-medium text-gray-900">
                    {order.title}
                  </p>

                  <p className="mt-0.5 text-xs text-gray-400">
                    Order #{order.id}
                  </p>

                  <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                    {order.description}
                  </p>
                </td>

                {/* Customer */}
                <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                  Customer #{order.customerId}
                </td>

                {/* Assigned employee */}
                <td className="whitespace-nowrap px-6 py-4">
                  {order.employeeId !== null ? (
                    <span className="text-gray-600">
                      Employee #{order.employeeId}
                    </span>
                  ) : (
                    <span className="text-gray-400">
                      Unassigned
                    </span>
                  )}
                </td>

                {/* Status */}
                <td className="px-6 py-4">
                  <OrderStatusBadge state={order.orderState} />
                </td>

                {/* Actions */}
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    aria-label={`View order ${order.id}`}
                    onClick={() => onViewOrder(order)}
                    className="inline-flex size-11 items-center
                               justify-center text-gray-400
                               hover:bg-gray-100 hover:text-gray-700"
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
        {orders.map((order) => (
          <article
            key={order.id}
            className="flex min-w-0 flex-col
                       border border-gray-200 bg-white"
          >
            <div className="flex flex-1 flex-col gap-3 p-4">
              {/* Order header */}
              <div
                className="flex flex-wrap items-start
                           justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="wrap-break-word font-semibold text-gray-900">
                    {order.title}
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    Order #{order.id}
                  </p>
                </div>

                <div className="shrink-0">
                  <OrderStatusBadge state={order.orderState} />
                </div>
              </div>

              {/* Description */}
              <p
                className="line-clamp-3 wrap-break-word text-sm
                           leading-relaxed text-gray-600"
              >
                {order.description}
              </p>

              {/* Customer and employee information */}
              <div
                className="mt-auto grid grid-cols-2 gap-3
                           border-t border-gray-100 pt-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">
                    Customer
                  </p>

                  <p className="mt-1 wrap-break-word text-sm font-medium text-gray-700">
                    Customer #{order.customerId}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-500">
                    Assigned to
                  </p>

                  <p className="mt-1 wrap-break-word text-sm font-medium text-gray-700">
                    {order.employeeId !== null
                      ? `Employee #${order.employeeId}`
                      : "Unassigned"}
                  </p>
                </div>
              </div>
            </div>

            {/* View order action */}
            <button
              type="button"
              aria-label={`View order ${order.id}`}
              onClick={() => onViewOrder(order)}
              className="flex min-h-11 w-full items-center
                         justify-between border-t border-gray-100
                         px-4 py-3 text-sm font-medium
                         text-blue-600 hover:bg-blue-50"
            >
              View order
              <ChevronRight size={18} />
            </button>
          </article>
        ))}
      </div>
    </>
  );
}