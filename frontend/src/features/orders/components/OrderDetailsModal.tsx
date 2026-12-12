import { useEffect, useRef, useState } from "react";
import { X, UserRound, ChevronDown } from "lucide-react";

import type { Order } from "../types";
import OrderStatusBadge from "./OrderStatusBadge";
import { useAssignOrder } from "../hooks/useAssignOrder";
import { useAssignableEmployees } from "../../employees/hooks/useAssignableEmployees";

interface OrderDetailsModalProps {
  order: Order;
  onClose: () => void;
}

export default function OrderDetailsModal({
  order,
  onClose,
}: OrderDetailsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [employeeId, setEmployeeId] = useState(
    order.employeeId?.toString() ?? "",
  );

  const {
    data: employees,
    isLoading,
    isError,
  } = useAssignableEmployees();

  const assignment = useAssignOrder();

  const canAssign =
    order.orderState === "NEW" ||
    order.orderState === "ASSIGNED";

  const assignedEmployee = employees?.find(
    (employee) => employee.id === order.employeeId,
  );

  useEffect(() => {
    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, []);

  async function handleAssign() {
    if (!employeeId || !canAssign || assignment.isPending) {
      return;
    }

    try {
      await assignment.mutateAsync({
        orderId: order.id,
        employeeId: Number(employeeId),
      });

      dialogRef.current?.close();
    } catch {
      // Error is displayed below.
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        if (assignment.isPending) {
          event.preventDefault();
        }
      }}
      aria-labelledby="order-dialog-title"
      className="fixed inset-0 m-auto w-[calc(100%-2rem)]
                 max-w-lg border border-gray-200
                 bg-white p-6 shadow-xl backdrop:bg-black/40"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-gray-400">
            ORDER #{order.id}
          </p>

          <h2
            id="order-dialog-title"
            className="mt-1 text-xl font-semibold tracking-tight"
          >
            {order.title}
          </h2>
        </div>

        <button
          type="button"
          aria-label="Close order details"
          disabled={assignment.isPending}
          onClick={() => dialogRef.current?.close()}
          className="cursor-pointer p-1
                     text-gray-500 hover:bg-gray-100
                     disabled:opacity-50"
        >
          <X size={20} />
        </button>
      </div>

      <div className="my-5 border-t border-gray-200" />

      {/* Description */}
      <div className="flex flex-col gap-1">
        <p className="text-sm text-gray-500">
          Description
        </p>

        <p className="whitespace-pre-wrap text-sm text-gray-800">
          {order.description}
        </p>
      </div>

      {/* Order information */}
      <div className="mt-5 grid grid-cols-2 gap-5">
        <div className="flex flex-col items-start gap-1">
          <p className="text-sm text-gray-500">
            Status
          </p>

          <OrderStatusBadge state={order.orderState} />
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-sm text-gray-500">
            Customer
          </p>

          <p className="text-sm font-medium">
            Customer #{order.customerId}
          </p>
        </div>

        <div className="col-span-2 flex flex-col gap-1">
          <p className="text-sm text-gray-500">
            Assigned employee
          </p>

          <p className="text-sm font-medium">
            {assignedEmployee
              ? `${assignedEmployee.firstName} ${assignedEmployee.lastName}`
              : order.employeeId !== null
                ? `Employee #${order.employeeId}`
                : "Unassigned"}
          </p>
        </div>
      </div>

      {/* Employee assignment */}
      {canAssign && (
        <>
          <div className="my-5 border-t border-gray-200" />

          <div className="flex flex-col gap-3">
            <div>
              <h3 className="font-semibold">
                Employee assignment
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Assign an employee to complete this work order.
              </p>
            </div>

            <div className="relative flex items-center">
              <UserRound
                size={16}
                className="pointer-events-none absolute left-3
                           text-gray-400"
              />

              <select
                aria-label="Select employee"
                value={employeeId}
                disabled={
                  isLoading ||
                  isError ||
                  assignment.isPending
                }
                onChange={(event) =>
                  setEmployeeId(event.target.value)
                }
                className="w-full cursor-pointer appearance-none
                           border border-gray-300
                           bg-white py-2.5 pl-9 pr-9 text-sm
                           outline-none focus:border-blue-500
                           disabled:opacity-50"
              >
                <option value="">
                  {isLoading
                    ? "Loading employees..."
                    : "Select an employee"}
                </option>

                {employees?.map((employee) => (
                  <option
                    key={employee.id}
                    value={employee.id}
                  >
                    {employee.firstName} {employee.lastName}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3
                           text-gray-400"
              />
            </div>

            {isError && (
              <p className="text-sm text-red-600">
                Unable to retrieve employees.
              </p>
            )}

            {assignment.isError && (
              <p
                role="alert"
                className="bg-red-50 p-3
                           text-sm text-red-600"
              >
                Unable to assign employee.
              </p>
            )}

            <button
              type="button"
              onClick={handleAssign}
              disabled={
                !employeeId ||
                isLoading ||
                isError ||
                Number(employeeId) === order.employeeId ||
                assignment.isPending
              }
              className="cursor-pointer bg-blue-600
                         px-4 py-2.5 text-sm font-medium
                         text-white hover:bg-blue-700
                         disabled:cursor-not-allowed
                         disabled:opacity-50"
            >
              {assignment.isPending
                ? "Assigning..."
                : order.employeeId !== null
                  ? "Reassign employee"
                  : "Assign employee"}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}