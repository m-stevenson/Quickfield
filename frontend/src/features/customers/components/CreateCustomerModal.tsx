import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";

import { useCreateCustomer } from "../hooks/useCreateCustomer";
import type { CreateCustomerRequest } from "../types";

interface CreateCustomerModalProps {
  onClose: () => void;
}

const inputClassName =
  "w-full border border-gray-300 p-2.5 text-sm " +
  "outline-none focus:border-blue-500";

export default function CreateCustomerModal({
  onClose,
}: CreateCustomerModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [customer, setCustomer] = useState<CreateCustomerRequest>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
  });

  const creation = useCreateCustomer();

  useEffect(() => {
    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, []);

  function updateCustomer(
    field: keyof CreateCustomerRequest,
    value: string
  ) {
    setCustomer((previous) => ({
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
        firstName: customer.firstName.trim(),
        lastName: customer.lastName.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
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
      aria-labelledby="create-customer-dialog-title"
      className="fixed inset-0 m-auto w-[calc(100%-2rem)]
                 max-w-lg max-h-[90dvh] overflow-y-auto
                 border border-gray-200 bg-white p-6
                 shadow-xl backdrop:bg-black/40"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="create-customer-dialog-title"
            className="text-xl font-semibold tracking-tight"
          >
            Create Customer
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Add a new customer to your organization.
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
          {/* Customer information */}
          {(
            [
              ["firstName", "First name", "text"],
              ["lastName", "Last name", "text"],
              ["email", "Email", "email"],
              ["phone", "Phone", "tel"],
              ["address", "Address", "text"],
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
                value={customer[field]}
                onChange={(e) =>
                  updateCustomer(field, e.target.value)
                }
                className={inputClassName}
                required
              />
            </div>
          ))}
        </fieldset>

        {/* Error */}
        {creation.isError && (
          <p role="alert" className="bg-red-50 p-3 text-sm text-red-600">
            {creation.error.message}
          </p>
        )}

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t
                        border-gray-200 pt-5">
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
              !customer.firstName.trim() ||
              !customer.lastName.trim() ||
              !customer.email.trim() ||
              !customer.phone.trim() ||
              !customer.address.trim()
            }
            className="cursor-pointer bg-blue-600 px-4 py-2.5
                       text-sm font-medium text-white
                       hover:bg-blue-700 disabled:opacity-50
                       disabled:cursor-not-allowed"
          >
            {creation.isPending ? "Creating..." : "Create Customer"}
          </button>
        </div>
      </form>
    </dialog>
  );
}