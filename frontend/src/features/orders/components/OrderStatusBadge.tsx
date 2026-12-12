import type { OrderState } from "../types";

const statusStyles: Record<OrderState, string> = {
  NEW: "bg-gray-100 text-gray-700",
  ASSIGNED: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const statusLabels: Record<OrderState, string> = {
  NEW: "New",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

interface OrderStatusBadgeProps {
  state: OrderState;
}

export default function OrderStatusBadge({
  state,
}: OrderStatusBadgeProps) {
  return (
    <span
      className={`inline-flex whitespace-nowrap
                  px-2.5 py-1 text-xs font-medium
                  ${statusStyles[state]}`}
    >
      {statusLabels[state]}
    </span>
  );
}