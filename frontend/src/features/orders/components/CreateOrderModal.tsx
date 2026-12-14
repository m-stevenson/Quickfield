import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";

import { useCreateOrder } from "../hooks/useCreateOrder";
import { useCustomers } from "../../customers/hooks/useCustomers";
import type { CustomerRequest } from "../../customers/types";

interface CreateOrderModalProps {
  onClose: () => void;
}

type CustomerMode = "existing" | "new";

const inputClassName =
  "w-full border border-gray-300 p-2.5 text-sm " +
  "outline-none focus:border-blue-500";

export default function CreateOrderModal({
  onClose,
}: CreateOrderModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [customerMode, setCustomerMode] =
    useState<CustomerMode>("existing");

  const [customerId, setCustomerId] = useState("");
  const [customerPage, setCustomerPage] = useState(0);

  const [newCustomer, setNewCustomer] = useState<CustomerRequest>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
  });

  const {
    data: customersPage,
    isLoading,
    isError,
  } = useCustomers(customerPage);

  const customers = customersPage?.content ?? [];

  const selectedCustomer = customers.find(
    (customer) => customer.id === Number(customerId)
  );

  const creation = useCreateOrder();

  useEffect(() => {
    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, []);

  function changeCustomerPage(page: number) {
    setCustomerId("");
    setCustomerPage(page);
  }

  function updateCustomer(
    field: keyof CustomerRequest,
    value: string
  ) {
    setNewCustomer((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (creation.isPending || !title.trim() || !description.trim()) {
      return;
    }

    const customer =
      customerMode === "existing"
        ? selectedCustomer
        : newCustomer;

    if (!customer) {
      return;
    }

    try {
      await creation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        customer: {
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
        },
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
      aria-labelledby="create-order-dialog-title"
      className="fixed inset-0 m-auto w-[calc(100%-2rem)]
                 max-w-lg max-h-[90dvh] overflow-y-auto
                 border border-gray-200 bg-white p-6
                 shadow-xl backdrop:bg-black/40"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="create-order-dialog-title"
            className="text-xl font-semibold tracking-tight"
          >
            Create Order
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Create a new work order for a customer.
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
          className="space-y-4"
        >
          {/* Title */}
          <div className="flex flex-col gap-1">
            <label htmlFor="title" className="text-sm text-gray-500">
              Title
            </label>

            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter order title"
              className={inputClassName}
              required
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="description"
              className="text-sm text-gray-500"
            >
              Description
            </label>

            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the work required"
              className={inputClassName}
              rows={4}
              required
            />
          </div>

          <div className="my-5 border-t border-gray-200" />

          <h3 className="font-semibold">Customer information</h3>

          {/* Customer mode selector */}
          <div className="flex border border-gray-300">
            <button
              type="button"
              aria-pressed={customerMode === "existing"}
              onClick={() => setCustomerMode("existing")}
              className={`flex-1 cursor-pointer px-3 py-2.5 text-sm ${
                customerMode === "existing"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              Existing Customer
            </button>

            <button
              type="button"
              aria-pressed={customerMode === "new"}
              onClick={() => setCustomerMode("new")}
              className={`flex-1 cursor-pointer px-3 py-2.5 text-sm ${
                customerMode === "new"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              New Customer
            </button>
          </div>

          {/* Existing customer */}
          {customerMode === "existing" && (
            <div className="space-y-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="customer"
                  className="text-sm text-gray-500"
                >
                  Select customer
                </label>

                <select
                  id="customer"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  disabled={isLoading || isError}
                  className={inputClassName}
                  required
                >
                  <option value="">
                    {isLoading
                      ? "Loading customers..."
                      : "Select a customer"}
                  </option>

                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.firstName} {customer.lastName}
                      {" - "}
                      {customer.email}
                    </option>
                  ))}
                </select>
              </div>

              {isError && (
                <p role="alert" className="text-sm text-red-600">
                  Unable to retrieve customers.
                </p>
              )}

              {/* Customer pagination */}
              {(customersPage?.totalPages ?? 0) > 1 && (
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    disabled={customerPage === 0 || isLoading}
                    onClick={() =>
                      changeCustomerPage(customerPage - 1)
                    }
                    className="text-sm text-blue-600 disabled:opacity-50"
                  >
                    Previous
                  </button>

                  <span className="text-xs text-gray-500">
                    Page {customerPage + 1} of {customersPage?.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={
                      isLoading ||
                      customerPage + 1 >=
                        (customersPage?.totalPages ?? 0)
                    }
                    onClick={() =>
                      changeCustomerPage(customerPage + 1)
                    }
                    className="text-sm text-blue-600 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}

              {/* Selected customer information */}
              {selectedCustomer && (
                <div className="space-y-1 border border-gray-200
                                bg-gray-50 p-3 text-sm">
                  <p className="font-medium">
                    {selectedCustomer.firstName}{" "}
                    {selectedCustomer.lastName}
                  </p>

                  <p className="text-gray-500">
                    {selectedCustomer.email}
                  </p>

                  <p className="text-gray-500">
                    {selectedCustomer.phone}
                  </p>

                  <p className="text-gray-500">
                    {selectedCustomer.address}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* New customer */}
          {customerMode === "new" && (
            <div className="grid grid-cols-2 gap-3">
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
                  <label
                    htmlFor={field}
                    className="text-sm text-gray-500"
                  >
                    {label}
                  </label>

                  <input
                    id={field}
                    type={type}
                    value={newCustomer[field]}
                    onChange={(e) =>
                      updateCustomer(field, e.target.value)
                    }
                    className={inputClassName}
                    required
                  />
                </div>
              ))}
            </div>
          )}
        </fieldset>

        {creation.isError && (
          <p role="alert" className="bg-red-50 p-3 text-sm text-red-600">
            Unable to create order. Please try again.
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
              !title.trim() ||
              !description.trim() ||
              (customerMode === "existing" &&
                (!selectedCustomer || isLoading || isError))
            }
            className="cursor-pointer bg-blue-600 px-4 py-2.5
                       text-sm font-medium text-white
                       hover:bg-blue-700 disabled:opacity-50
                       disabled:cursor-not-allowed"
          >
            {creation.isPending ? "Creating..." : "Create Order"}
          </button>
        </div>
      </form>
    </dialog>
  );
}