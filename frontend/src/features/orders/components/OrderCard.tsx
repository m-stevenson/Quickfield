import type { Order } from "../types";
import OrderStatusBadge from "./OrderStatusBadge";

interface OrderCardProps {
  order: Order;
}

export default function OrderCard({ order }: OrderCardProps) {
  return (
    <article
      className="min-w-0 border border-gray-200
                 bg-white p-4 sm:p-5"
    >
      {/* Order header */}
      <div
        className="mb-3 flex flex-wrap
                   items-start justify-between gap-2"
      >
        <div className="min-w-0 flex-1">
          <h3 className="break-words font-semibold text-gray-900">
            {order.title}
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Order #{order.id}
          </p>
        </div>

        <div className="shrink-0">
          <OrderStatusBadge state={order.orderState} />
        </div>
      </div>

      {/* Description */}
      <p
        className="whitespace-pre-wrap break-words
                   text-sm leading-relaxed text-gray-600"
      >
        {order.description}
      </p>
    </article>
  );
}