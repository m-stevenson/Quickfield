import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { X } from "lucide-react";

import { useCreateEmployee } from "../hooks/useCreateEmployee";
import type { CreateEmployeeRequest } from "../types";

interface CreateEmployeeModalProps {
  onClose: () => void;
}

const inputClassName =
  "min-h-11 w-full min-w-0 border border-gray-300 " +
  "p-3 text-base outline-none focus:border-blue-500 sm:text-sm";

export default function CreateEmployeeModal({
  onClose,
}: CreateEmployeeModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [employee, setEmployee] = useState<CreateEmployeeRequest>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });

  const creation = useCreateEmployee();

  const isFormValid =
    !!employee.firstName.trim() &&
    !!employee.lastName.trim() &&
    !!employee.email.trim() &&
    !!employee.phone.trim() &&
    !!employee.password;

  useEffect(() => {
    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, []);

  function updateEmployee(
    field: keyof CreateEmployeeRequest,
    value: string,
  ) {
    setEmployee((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (creation.isPending || !isFormValid) {
      return;
    }

    try {
      await creation.mutateAsync({
        firstName: employee.firstName.trim(),
        lastName: employee.lastName.trim(),
        email: employee.email.trim(),
        phone: employee.phone.trim(),
        password: employee.password,
      });

      dialogRef.current?.close();
    } catch {
      // Error displayed through creation.isError
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        if (creation.isPending) {
          event.preventDefault();
        }
      }}
      aria-labelledby="create-employee-dialog-title"
      className="fixed inset-0 m-auto
                 w-[calc(100%-1.5rem)] max-w-lg
                 max-h-[90dvh] overflow-y-auto
                 overscroll-contain border border-gray-200
                 bg-white p-4 shadow-xl
                 backdrop:bg-black/40 sm:p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h2
          id="create-employee-dialog-title"
          className="min-w-0 text-lg font-semibold
                     tracking-tight sm:text-xl"
        >
          Create Employee
        </h2>

        <button
          type="button"
          aria-label="Close modal"
          disabled={creation.isPending}
          onClick={() => dialogRef.current?.close()}
          className="flex size-11 shrink-0 items-center
                     justify-center text-gray-500
                     hover:bg-gray-100 disabled:opacity-50"
        >
          <X size={22} />
        </button>
      </div>

      <div className="my-4 border-t border-gray-200 sm:my-5" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset
          disabled={creation.isPending}
          className="grid min-w-0 grid-cols-1 gap-3
                     sm:grid-cols-2"
        >
          {/* Employee information */}
          {(
            [
              ["firstName", "First name", "text", "given-name"],
              ["lastName", "Last name", "text", "family-name"],
              ["email", "Email", "email", "email"],
              ["phone", "Phone", "tel", "tel"],
              ["password", "Password", "password", "new-password"],
            ] as const
          ).map(([field, label, type, autoComplete]) => (
            <div
              key={field}
              className={`flex min-w-0 flex-col gap-1 ${
                field === "firstName" || field === "lastName"
                  ? ""
                  : "sm:col-span-2"
              }`}
            >
              <label
                htmlFor={`employee-${field}`}
                className="text-sm font-medium text-gray-600"
              >
                {label}
              </label>

              <input
                id={`employee-${field}`}
                name={field}
                type={type}
                autoComplete={autoComplete}
                value={employee[field]}
                onChange={(event) =>
                  updateEmployee(field, event.target.value)
                }
                className={inputClassName}
                required
              />
            </div>
          ))}
        </fieldset>

        {/* Default role information */}
        <div className="border border-gray-200 bg-gray-50 p-3">
          <p className="text-sm font-medium">
            Default role
          </p>

          <p className="mt-1 text-sm leading-relaxed text-gray-500">
            New employees are assigned the 'Employee' role by default.
          </p>
        </div>

        {/* Error */}
        {creation.isError && (
          <p
            role="alert"
            className="wrap-break-word bg-red-50 p-3
                       text-sm text-red-600"
          >
            {creation.error.message}
          </p>
        )}

        {/* Footer */}
        <div
          className="flex flex-col-reverse gap-2
                     border-t border-gray-200 pt-4
                     sm:flex-row sm:justify-end sm:gap-3 sm:pt-5"
        >
          <button
            type="button"
            disabled={creation.isPending}
            onClick={() => dialogRef.current?.close()}
            className="min-h-11 w-full border border-gray-300
                       px-4 py-2.5 text-sm font-medium
                       hover:bg-gray-50 disabled:opacity-50
                       sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={creation.isPending || !isFormValid}
            className="min-h-11 w-full bg-blue-600
                       px-4 py-2.5 text-sm font-medium
                       text-white hover:bg-blue-700
                       disabled:cursor-not-allowed
                       disabled:opacity-50 sm:w-auto"
          >
            {creation.isPending
              ? "Creating..."
              : "Create Employee"}
          </button>
        </div>
      </form>
    </dialog>
  );
}