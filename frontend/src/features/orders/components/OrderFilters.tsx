import { ChevronDown, ListFilter } from "lucide-react";
import type { OrderState } from "../types";

interface OrderFiltersProps {
  state: OrderState | undefined;
  onStateChange: (state: OrderState | undefined) => void;
}

export default function OrderFilters({
  state,
  onStateChange,
}: OrderFiltersProps) {
  return (
    <div className="relative flex items-center">
      <ListFilter
        size={16}
        className="pointer-events-none absolute left-3 text-gray-500"
      />

      <select
        aria-label="Filter orders by status"
        value={state ?? ""}
        onChange={(event) =>
          onStateChange(
            event.target.value
              ? (event.target.value as OrderState)
              : undefined,
          )
        }
        className="cursor-pointer appearance-none
                   border border-gray-300 bg-white py-2
                   pl-9 pr-9 text-sm outline-none
                   focus:border-blue-500"
      >
        <option value="">All statuses</option>
        <option value="NEW">New</option>
        <option value="ASSIGNED">Assigned</option>
        <option value="IN_PROGRESS">In progress</option>
        <option value="COMPLETED">Completed</option>
        <option value="CANCELLED">Cancelled</option>
      </select>

      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 text-gray-500"
      />
    </div>
  );
}