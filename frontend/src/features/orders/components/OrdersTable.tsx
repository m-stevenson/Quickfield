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
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr className="text-gray-500">
            <th className="px-6 py-3 font-medium">
              Order
            </th>

            <th className="px-6 py-3 font-medium">
              Customer
            </th>

            <th className="px-6 py-3 font-medium">
              Assigned to
            </th>

            <th className="px-6 py-3 font-medium">
              Status
            </th>

            <th className="px-6 py-3">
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
                <p className="font-medium text-gray-900">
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