import { ChevronRight } from "lucide-react";
import type { Order } from "../types";
import OrderStatusBadge from "./OrderStatusBadge";

interface OrderCardProps {
  order: Order;
  onViewOrder: (order: Order) => void;
}

export default function OrderCard({ order, onViewOrder }: OrderCardProps) {
  return (
    <article
      className="flex min-w-0 flex-col
                 border border-gray-200 bg-white"
    >
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        {/* Order header */}
        <div
          className="flex flex-wrap items-start
                     justify-between gap-2"
        >
          <div className="min-w-0 flex-1">
            <h3 className="wrap-break-word font-semibold text-gray-900">
              {order.title}
            </h3>

            <p className="mt-1 text-xs text-gray-500">Order #{order.id}</p>
          </div>

          <div className="shrink-0">
            <OrderStatusBadge state={order.orderState} />
          </div>
        </div>

        {/* Description preview */}
        <p
          className="line-clamp-3 wrap-break-word
                     text-sm leading-relaxed text-gray-600"
        >
          {order.description}
        </p>
      </div>

      {/* View order */}
      <button
        type="button"
        aria-label={`View order ${order.id}`}
        onClick={() => onViewOrder(order)}
        className="flex min-h-11 w-full items-center
                   justify-between border-t border-gray-100
                   px-4 py-3 text-sm font-medium
                   text-blue-600 hover:bg-blue-50
                   sm:px-5"
      >
        View order
        <ChevronRight size={18} />
      </button>
    </article>
  );
}
