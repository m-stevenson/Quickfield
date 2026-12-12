import type { Order } from "../types";
import { Ellipsis } from "lucide-react";
import OrderStatusBadge from "./OrderStatusBadge";

interface OrderCardProps {
  order: Order;
}

export default function OrderCard({ order }: OrderCardProps) {
  return (
    <article className="border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-start gap-4">
        <div>
          <h3 className="font-semibold text-gray-900">{order.title}</h3>

          <p className="text-xs text-gray-500">Order #{order.id}</p>
        </div>

        <OrderStatusBadge state={order.orderState} />
      </div>

      <div className="justify-between flex">
        <p className="text-sm text-gray-600">{order.description}</p>
        <a className="hover:cursor-pointer">
          <Ellipsis />
        </a>
      </div>
    </article>
  );
}
