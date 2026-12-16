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
      className="fixed inset-0 m-auto
                 w-[calc(100%-1.5rem)] max-w-md
                 max-h-[90dvh] overflow-y-auto
                 overscroll-contain border border-gray-200
                 bg-white p-4 shadow-xl
                 backdrop:bg-black/40 sm:p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h2
          id="employee-dialog-title"
          className="min-w-0 text-lg font-semibold sm:text-xl"
        >
          Employee details
        </h2>

        <button
          type="button"
          aria-label="Close employee details"
          onClick={handleClose}
          className="flex size-11 shrink-0 items-center
                     justify-center text-gray-500
                     hover:bg-gray-100"
        >
          <X size={22} />
        </button>
      </div>

      <div className="my-4 border-t border-gray-200 sm:my-5" />

      {/* Employee profile */}
      <div className="flex items-start gap-3 sm:gap-4">
        <div
          className="flex size-12 shrink-0
                     items-center justify-center
                     rounded-full bg-blue-50
                     text-lg font-semibold text-blue-600
                     sm:size-14"
        >
          {employee.firstName[0]}
          {employee.lastName[0]}
        </div>

        <div className="min-w-0 flex-1">
          <div
            className="flex flex-col items-start gap-2
                       sm:flex-row sm:flex-wrap sm:items-center
                       sm:justify-between"
          >
            <div className="min-w-0">
              <h3 className="wrap-break-word font-semibold">
                {employee.firstName} {employee.lastName}
              </h3>

              <p className="mt-0.5 text-sm text-gray-500">
                Employee #{employee.id}
              </p>
            </div>

            <div className="shrink-0">
              <EmployeeRoleBadge role={employee.role} />
            </div>
          </div>
        </div>
      </div>

      <div className="my-5 border-t border-gray-200" />

      {/* Contact information */}
      <h3 className="mb-4 text-sm font-semibold">
        Contact information
      </h3>

      <div className="flex flex-col gap-4 sm:gap-5">
        {/* Email */}
        <div className="flex items-start gap-3">
          <Mail
            size={18}
            className="mt-1 shrink-0 text-gray-400"
          />

          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500">
              Email address
            </p>

            <a
              href={`mailto:${employee.email}`}
              className="mt-1 inline-block break-all
                         text-sm font-medium hover:text-blue-600"
            >
              {employee.email}
            </a>
          </div>
        </div>

        {/* Phone */}
        <div className="flex items-start gap-3">
          <Phone
            size={18}
            className="mt-1 shrink-0 text-gray-400"
          />

          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500">
              Phone number
            </p>

            {employee.phone ? (
              <a
                href={`tel:${employee.phone}`}
                className="mt-1 inline-block wrap-break-word
                           text-sm font-medium hover:text-blue-600"
              >
                {employee.phone}
              </a>
            ) : (
              <p className="mt-1 text-sm text-gray-500">
                Not provided
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Role information */}
      <div className="my-5 border-t border-gray-200" />

      <div className="flex items-start gap-3">
        <ShieldCheck
          size={18}
          className="mt-1 shrink-0 text-gray-400"
        />

        <div className="min-w-0">
          <p className="text-xs text-gray-500">
            Account role
          </p>

          <p className="mt-1 text-sm font-medium capitalize">
            {employee.role.toLowerCase()}
          </p>
        </div>
      </div>
    </dialog>
  );
}