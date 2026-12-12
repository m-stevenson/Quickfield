import { useEffect, useRef } from "react";
import { X, Mail, Phone, ShieldCheck } from "lucide-react";
import type { Employee } from "../types";
import EmployeeRoleBadge from "./EmployeeRoleBadge";

interface EmployeeDetailsModalProps {
  employee: Employee;
  onClose: () => void;
}

export default function EmployeeDetailsModal({
  employee,
  onClose,
}: EmployeeDetailsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, []);

  function handleClose() {
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="employee-dialog-title"
      className="fixed inset-0 m-auto w-[calc(100%-2rem)]
                 max-w-md border border-gray-200
                 bg-white p-6 shadow-xl backdrop:bg-black/40"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 id="employee-dialog-title" className="text-lg font-semibold">
          Employee details
        </h2>

        <button
          type="button"
          aria-label="Close employee details"
          onClick={handleClose}
          className="cursor-pointer p-1
                     text-gray-500 hover:bg-gray-100"
        >
          <X size={20} />
        </button>
      </div>

      <div className="my-5 border-t border-gray-200" />

      {/* Employee profile */}
      <div className="flex items-center gap-4">
        <div
          className="flex h-14 w-14 shrink-0
                        items-center justify-center
                         bg-blue-50
                        text-lg font-semibold text-blue-600"
        >
          {employee.firstName[0]}
          {employee.lastName[0]}
        </div>

        <div className="flex-1">
          <h3 className="font-semibold">
            {employee.firstName} {employee.lastName}
          </h3>

          <p className="text-sm text-gray-500">Employee #{employee.id}</p>
        </div>

        <EmployeeRoleBadge role={employee.role} />
      </div>

      <div className="my-5 border-t border-gray-200" />

      {/* Contact information */}
      <h3 className="mb-4 text-sm font-semibold">Contact information</h3>

      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <Mail size={18} className="text-gray-400" />

          <div className="min-w-0">
            <p className="text-xs text-gray-500">Email address</p>

            <a
              href={`mailto:${employee.email}`}
              className="break-all text-sm font-medium
                         hover:text-blue-600"
            >
              {employee.email}
            </a>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Phone size={18} className="text-gray-400" />

          <div>
            <p className="text-xs text-gray-500">Phone number</p>

            {employee.phone ? (
              <a
                href={`tel:${employee.phone}`}
                className="text-sm font-medium hover:text-blue-600"
              >
                {employee.phone}
              </a>
            ) : (
              <p className="text-sm text-gray-500">Not provided</p>
            )}
          </div>
        </div>
      </div>

      {/* Role information */}
      <div className="my-5 border-t border-gray-200" />

      <div className="flex items-center gap-3">
        <ShieldCheck size={18} className="text-gray-400" />

        <div>
          <p className="text-xs text-gray-500">Account role</p>

          <p className="text-sm font-medium capitalize">
            {employee.role.toLowerCase()}
          </p>
        </div>
      </div>
    </dialog>
  );
}
