import { useEffect, useRef, useState } from "react";
import { X, UserRound, ChevronDown } from "lucide-react";

import type { Order } from "../types";
import OrderStatusBadge from "./OrderStatusBadge";
import OrderCustomerInfo from "./OrderCustomerInfo";

import { useAssignOrder } from "../hooks/useAssignOrder";
import { useAssignableEmployees } from "../../employees/hooks/useAssignableEmployees";
import { useAuth } from "../../auth/context/AuthContext";

interface OrderDetailsModalProps {
  order: Order;
  onClose: () => void;
}

export default function OrderDetailsModal({
  order,
  onClose,
}: OrderDetailsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const { employee } = useAuth();

  const [employeeId, setEmployeeId] = useState(
    order.employeeId?.toString() ?? "",
  );

  const canManageOrders =
    employee?.role === "MANAGER" || employee?.role === "ADMIN";

  const canAssign =
    canManageOrders &&
    (order.orderState === "NEW" || order.orderState === "ASSIGNED");

  const {
    data: employees,
    isLoading,
    isError,
  } = useAssignableEmployees(canManageOrders);

  const assignment = useAssignOrder();

  const assignedEmployee = canManageOrders
    ? employees?.find((candidate) => candidate.id === order.employeeId)
    : undefined;

  const isAssignedToCurrentEmployee =
    employee != null && employee.id === order.employeeId;

  const assignedEmployeeName = isAssignedToCurrentEmployee
    ? `${employee.firstName} ${employee.lastName} (You)`
    : assignedEmployee
      ? `${assignedEmployee.firstName} ${assignedEmployee.lastName}`
      : order.employeeId !== null
        ? `Employee #${order.employeeId}`
        : "Unassigned";

  const isAssignmentDisabled =
    !canAssign ||
    !employeeId ||
    isLoading ||
    isError ||
    Number(employeeId) === order.employeeId ||
    assignment.isPending;

  useEffect(() => {
    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, []);

  async function handleAssign() {
    if (isAssignmentDisabled) {
      return;
    }

    try {
      await assignment.mutateAsync({
        orderId: order.id,
        employeeId: Number(employeeId),
      });

      dialogRef.current?.close();
    } catch {
      // Error displayed through assignment.isError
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
      className="fixed inset-0 m-auto
                 w-[calc(100%-1.5rem)] max-w-lg
                 max-h-[90dvh] overflow-y-auto
                 overscroll-contain border border-gray-200
                 bg-white p-4 shadow-xl
                 backdrop:bg-black/40 sm:p-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-gray-400">ORDER #{order.id}</p>

          <h2
            id="order-dialog-title"
            className="mt-1 wrap-break-word text-lg
                       font-semibold tracking-tight
                       sm:text-xl"
          >
            {order.title}
          </h2>
        </div>

        <button
          type="button"
          aria-label="Close order details"
          disabled={assignment.isPending}
          onClick={() => dialogRef.current?.close()}
          className="flex size-11 shrink-0 items-center
                     justify-center text-gray-500
                     hover:bg-gray-100 disabled:opacity-50"
        >
          <X size={22} />
        </button>
      </div>

      <div className="my-4 border-t border-gray-200 sm:my-5" />

      {/* Description */}
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm text-gray-500">Description</p>

        <p
          className="whitespace-pre-wrap wrap-break-word
                     text-sm leading-relaxed text-gray-800"
        >
          {order.description}
        </p>
      </div>

      {/* Order status */}
      <div className="mt-5 flex flex-col items-start gap-2">
        <p className="text-sm text-gray-500">Status</p>

        <OrderStatusBadge state={order.orderState} />
      </div>

      <div className="my-5 border-t border-gray-200" />

      {/* Customer information */}
      <OrderCustomerInfo orderId={order.id} />

      <div className="my-5 border-t border-gray-200" />

      {/* Assigned employee */}
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm text-gray-500">Assigned employee</p>

        <p className="wrap-break-word text-sm font-medium">
          {assignedEmployeeName}
        </p>
      </div>

      {/* Manager and admin assignment controls */}
      {canAssign && (
        <div className="mt-5 flex min-w-0 flex-col gap-3">
          <h3 className="font-semibold">
            {order.employeeId !== null
              ? "Reassign employee"
              : "Assign employee"}
          </h3>

          <div className="relative flex w-full items-center">
            <UserRound
              size={16}
              className="pointer-events-none absolute
                         left-3 text-gray-400"
            />

            <select
              aria-label="Select employee"
              value={employeeId}
              disabled={isLoading || isError || assignment.isPending}
              onChange={(event) => setEmployeeId(event.target.value)}
              className="min-h-11 w-full min-w-0
                         cursor-pointer appearance-none
                         border border-gray-300 bg-white
                         py-2.5 pl-9 pr-9 text-base
                         outline-none focus:border-blue-500
                         disabled:opacity-50 sm:text-sm"
            >
              <option value="">
                {isLoading ? "Loading employees..." : "Select an employee"}
              </option>

              {employees?.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.firstName} {candidate.lastName}
                </option>
              ))}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute
                         right-3 text-gray-400"
            />
          </div>

          {isError && (
            <p role="alert" className="text-sm text-red-600">
              Unable to retrieve employees.
            </p>
          )}

          {assignment.isError && (
            <p role="alert" className="bg-red-50 p-3 text-sm text-red-600">
              Unable to assign employee.
            </p>
          )}

          <button
            type="button"
            onClick={handleAssign}
            disabled={isAssignmentDisabled}
            className="min-h-11 w-full cursor-pointer
                       bg-blue-600 px-4 py-3
                       text-sm font-medium text-white
                       hover:bg-blue-700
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
      )}
    </dialog>
  );
}
