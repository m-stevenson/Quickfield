import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";

import { useCreateEmployee } from "../hooks/useCreateEmployee";
import type { CreateEmployeeRequest } from "../types";

interface CreateEmployeeModalProps {
  onClose: () => void;
}

const inputClassName =
  "w-full border border-gray-300 p-2.5 text-sm " +
  "outline-none focus:border-blue-500";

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

  useEffect(() => {
    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, []);

  function updateEmployee(field: keyof CreateEmployeeRequest, value: string) {
    setEmployee((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (creation.isPending) {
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
      className="fixed inset-0 m-auto w-[calc(100%-2rem)]
                 max-w-lg max-h-[90dvh] overflow-y-auto
                 border border-gray-200 bg-white p-6
                 shadow-xl backdrop:bg-black/40"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="create-employee-dialog-title"
            className="text-xl font-semibold tracking-tight"
          >
            Create Employee
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Add a new employee to your organization.
          </p>
        </div>

        <button
          type="button"
          aria-label="Close modal"
          disabled={creation.isPending}
          onClick={() => dialogRef.current?.close()}
          className="cursor-pointer p-1 text-gray-500
                     hover:bg-gray-100 disabled:opacity-50"
        >
          <X size={20} />
        </button>
      </div>

      <div className="my-5 border-t border-gray-200" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset
          disabled={creation.isPending}
          className="grid grid-cols-2 gap-3"
        >
          {/* Employee information */}
          {(
            [
              ["firstName", "First name", "text"],
              ["lastName", "Last name", "text"],
              ["email", "Email", "email"],
              ["phone", "Phone", "tel"],
              ["password", "Password", "password"]
            ] as const
          ).map(([field, label, type]) => (
            <div
              key={field}
              className={`flex flex-col gap-1 ${
                field === "firstName" || field === "lastName"
                  ? ""
                  : "col-span-2"
              }`}
            >
              <label htmlFor={field} className="text-sm text-gray-500">
                {label}
              </label>

              <input
                id={field}
                type={type}
                value={employee[field]}
                onChange={(e) => updateEmployee(field, e.target.value)}
                className={inputClassName}
                required
              />
            </div>
          ))}
        </fieldset>

        {/* Default role information */}
        <div className="border border-gray-200 bg-gray-50 p-3">
          <p className="text-sm font-medium">Default role</p>

          <p className="mt-1 text-sm text-gray-500">
            New employees are assigned the 'Employee' role by default
          </p>
        </div>

        {/* Error */}
        {creation.isError && (
          <p role="alert" className="bg-red-50 p-3 text-sm text-red-600">
            {creation.error.message}
          </p>
        )}

        {/* Footer */}
        <div
          className="flex justify-end gap-3 border-t
                        border-gray-200 pt-5"
        >
          <button
            type="button"
            disabled={creation.isPending}
            onClick={() => dialogRef.current?.close()}
            className="cursor-pointer border border-gray-300
                       px-4 py-2.5 text-sm disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              creation.isPending ||
              !employee.firstName.trim() ||
              !employee.lastName.trim() ||
              !employee.email.trim() ||
              !employee.phone.trim()
            }
            className="cursor-pointer bg-blue-600 px-4 py-2.5
                       text-sm font-medium text-white
                       hover:bg-blue-700 disabled:opacity-50
                       disabled:cursor-not-allowed"
          >
            {creation.isPending ? "Creating..." : "Create Employee"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
