import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

import { useCreateOrder } from "../hooks/useCreateOrder";
import { useCustomers } from "../../customers/hooks/useCustomers";
import type { CreateCustomerRequest, UpdateCustomerRequest } from "../../customers/types";

interface CreateOrderModalProps {
  onClose: () => void;
}

type CustomerMode = "existing" | "new";

const inputClassName =
  "min-h-11 w-full min-w-0 border border-gray-300 " +
  "p-3 text-base outline-none focus:border-blue-500 sm:text-sm";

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

  const [newCustomer, setNewCustomer] = useState<CreateCustomerRequest>({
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
    isPlaceholderData,
  } = useCustomers(customerPage);

  const customers = customersPage?.content ?? [];

  const selectedCustomer = customers.find(
    (customer) => customer.id === Number(customerId),
  );

  const creation = useCreateOrder();

  const isNewCustomerValid =
    !!newCustomer.firstName.trim() &&
    !!newCustomer.lastName.trim() &&
    !!newCustomer.email.trim() &&
    !!newCustomer.phone.trim() &&
    !!newCustomer.address.trim();

  const isFormValid =
    !!title.trim() &&
    !!description.trim() &&
    (customerMode === "existing"
      ? !!selectedCustomer &&
        !isLoading &&
        !isError &&
        !isPlaceholderData
      : isNewCustomerValid);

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
    field: keyof UpdateCustomerRequest,
    value: string,
  ) {
    setNewCustomer((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (creation.isPending || !isFormValid) {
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
          firstName: customer.firstName.trim(),
          lastName: customer.lastName.trim(),
          email: customer.email.trim(),
          phone: customer.phone.trim(),
          address: customer.address.trim(),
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
          id="create-order-dialog-title"
          className="min-w-0 text-lg font-semibold
                     tracking-tight sm:text-xl"
        >
          Create Order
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
          className="min-w-0 space-y-4"
        >
          {/* Title */}
          <div className="flex min-w-0 flex-col gap-1">
            <label
              htmlFor="order-title"
              className="text-sm font-medium text-gray-600"
            >
              Title
            </label>

            <input
              id="order-title"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter order title"
              className={inputClassName}
              required
            />
          </div>

          {/* Description */}
          <div className="flex min-w-0 flex-col gap-1">
            <label
              htmlFor="order-description"
              className="text-sm font-medium text-gray-600"
            >
              Description
            </label>

            <textarea
              id="order-description"
              name="description"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Describe the work required"
              className={`${inputClassName} resize-y`}
              rows={4}
              required
            />
          </div>

          <div className="my-4 border-t border-gray-200 sm:my-5" />

          <h3 className="font-semibold">
            Customer information
          </h3>

          {/* Customer mode selector */}
          <div
            className="grid grid-cols-2 border border-gray-300"
            role="group"
            aria-label="Customer selection mode"
          >
            <button
              type="button"
              aria-pressed={customerMode === "existing"}
              onClick={() => setCustomerMode("existing")}
              className={`min-h-11 min-w-0 px-2 py-3
                          text-sm font-medium sm:px-3 ${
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
              className={`min-h-11 min-w-0 px-2 py-3
                          text-sm font-medium sm:px-3 ${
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
            <div className="min-w-0 space-y-3">
              <div className="flex min-w-0 flex-col gap-1">
                <label
                  htmlFor="order-customer"
                  className="text-sm font-medium text-gray-600"
                >
                  Select customer
                </label>

                <select
                  id="order-customer"
                  value={customerId}
                  onChange={(event) =>
                    setCustomerId(event.target.value)
                  }
                  disabled={
                    isLoading ||
                    isError ||
                    isPlaceholderData
                  }
                  className={`${inputClassName} max-w-full
                              truncate bg-white disabled:opacity-50`}
                  required
                >
                  <option value="">
                    {isLoading || isPlaceholderData
                      ? "Loading customers..."
                      : "Select a customer"}
                  </option>

                  {customers.map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.firstName} {customer.lastName}
                      {" - "}
                      {customer.email}
                    </option>
                  ))}
                </select>
              </div>

              {/* Customer loading error */}
              {isError && (
                <p
                  role="alert"
                  className="text-sm text-red-600"
                >
                  Unable to retrieve customers.
                </p>
              )}

              {/* Empty customer list */}
              {!isLoading &&
                !isError &&
                !isPlaceholderData &&
                customers.length === 0 && (
                  <div
                    className="border border-gray-200
                               bg-gray-50 p-3 text-sm
                               text-gray-500"
                  >
                    <p>No customers found on this page.</p>

                    <button
                      type="button"
                      onClick={() => setCustomerMode("new")}
                      className="mt-1 min-h-11 font-medium
                                 text-blue-600 hover:underline"
                    >
                      Create a new customer
                    </button>
                  </div>
                )}

              {/* Customer pagination */}
              {(customersPage?.totalPages ?? 0) > 1 && (
                <div
                  className="flex flex-wrap items-center
                             justify-between gap-2"
                >
                  <button
                    type="button"
                    aria-label="Previous customer page"
                    disabled={
                      customerPage === 0 ||
                      isLoading ||
                      isPlaceholderData
                    }
                    onClick={() =>
                      changeCustomerPage(customerPage - 1)
                    }
                    className="flex min-h-11 items-center
                               gap-1 border border-gray-200
                               px-2 text-sm text-gray-600
                               hover:bg-gray-50
                               disabled:opacity-40 sm:px-3"
                  >
                    <ChevronLeft size={18} />

                    <span className="hidden sm:inline">
                      Previous
                    </span>
                  </button>

                  <span className="whitespace-nowrap text-xs text-gray-500">
                    Page {customerPage + 1} of{" "}
                    {customersPage?.totalPages}
                  </span>

                  <button
                    type="button"
                    aria-label="Next customer page"
                    disabled={
                      isLoading ||
                      isPlaceholderData ||
                      customerPage + 1 >=
                        (customersPage?.totalPages ?? 0)
                    }
                    onClick={() =>
                      changeCustomerPage(customerPage + 1)
                    }
                    className="flex min-h-11 items-center
                               gap-1 border border-gray-200
                               px-2 text-sm text-gray-600
                               hover:bg-gray-50
                               disabled:opacity-40 sm:px-3"
                  >
                    <span className="hidden sm:inline">
                      Next
                    </span>

                    <ChevronRight size={18} />
                  </button>
                </div>
              )}

              {/* Selected customer information */}
              {selectedCustomer && !isPlaceholderData && (
                <div
                  className="min-w-0 space-y-1
                             border border-gray-200
                             bg-gray-50 p-3 text-sm"
                >
                  <p className="wrap-break-word font-medium">
                    {selectedCustomer.firstName}{" "}
                    {selectedCustomer.lastName}
                  </p>

                  <p className="break-all text-gray-500">
                    {selectedCustomer.email}
                  </p>

                  <p className="wrap-break-word text-gray-500">
                    {selectedCustomer.phone}
                  </p>

                  <p className="whitespace-pre-wrap wrap-break-word text-gray-500">
                    {selectedCustomer.address}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* New customer */}
          {customerMode === "new" && (
            <div
              className="grid min-w-0 grid-cols-1
                         gap-3 sm:grid-cols-2"
            >
              {(
                [
                  ["firstName", "First name", "text", "given-name"],
                  ["lastName", "Last name", "text", "family-name"],
                  ["email", "Email", "email", "email"],
                  ["phone", "Phone", "tel", "tel"],
                  ["address", "Address", "text", "street-address"],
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
                    htmlFor={`order-customer-${field}`}
                    className="text-sm font-medium text-gray-600"
                  >
                    {label}
                  </label>

                  <input
                    id={`order-customer-${field}`}
                    name={field}
                    type={type}
                    autoComplete={autoComplete}
                    value={newCustomer[field]}
                    onChange={(event) =>
                      updateCustomer(field, event.target.value)
                    }
                    className={inputClassName}
                    required
                  />
                </div>
              ))}
            </div>
          )}
        </fieldset>

        {/* Error */}
        {creation.isError && (
          <p
            role="alert"
            className="wrap-break-word bg-red-50 p-3
                       text-sm text-red-600"
          >
            Unable to create order. Please try again.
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
              : "Create Order"}
          </button>
        </div>
      </form>
    </dialog>
  );
}