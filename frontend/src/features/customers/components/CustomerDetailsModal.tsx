import { useEffect, useRef } from "react";
import { Mail, Phone, MapPin, X } from "lucide-react";

import type { CustomerResponse } from "../types";

interface CustomerDetailsModalProps {
  customer: CustomerResponse;
  onClose: () => void;
}

export default function CustomerDetailsModal({
  customer,
  onClose,
}: CustomerDetailsModalProps) {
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
      aria-labelledby="customer-dialog-title"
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
          id="customer-dialog-title"
          className="min-w-0 text-lg font-semibold sm:text-xl"
        >
          Customer details
        </h2>

        <button
          type="button"
          aria-label="Close customer details"
          onClick={handleClose}
          className="flex size-11 shrink-0 items-center
                     justify-center text-gray-500
                     hover:bg-gray-100"
        >
          <X size={22} />
        </button>
      </div>

      <div className="my-4 border-t border-gray-200 sm:my-5" />

      {/* Customer profile */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div
          className="flex size-12 shrink-0
                     items-center justify-center
                     rounded-full bg-blue-50
                     text-lg font-semibold text-blue-600
                     sm:size-14"
        >
          {customer.firstName[0]}
          {customer.lastName[0]}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="wrap-break-word font-semibold">
            {customer.firstName} {customer.lastName}
          </h3>

          <p className="mt-0.5 text-sm text-gray-500">
            Customer #{customer.id}
          </p>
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
              href={`mailto:${customer.email}`}
              className="mt-1 inline-block break-all
                         text-sm font-medium hover:text-blue-600"
            >
              {customer.email}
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

            {customer.phone ? (
              <a
                href={`tel:${customer.phone}`}
                className="mt-1 inline-block wrap-break-word
                           text-sm font-medium hover:text-blue-600"
              >
                {customer.phone}
              </a>
            ) : (
              <p className="mt-1 text-sm text-gray-500">
                Not provided
              </p>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="flex items-start gap-3">
          <MapPin
            size={18}
            className="mt-1 shrink-0 text-gray-400"
          />

          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500">
              Address
            </p>

            <p
              className="mt-1 whitespace-pre-wrap wrap-break-word
                         text-sm font-medium leading-relaxed"
            >
              {customer.address || "Not provided"}
            </p>
          </div>
        </div>
      </div>
    </dialog>
  );
}