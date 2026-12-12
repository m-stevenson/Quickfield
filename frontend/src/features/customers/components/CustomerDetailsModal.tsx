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
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="customer-dialog-title"
      className="fixed inset-0 m-auto w-full max-w-md
                 border border-gray-200 bg-white
                 p-6 shadow-xl backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between">
        <h2
          id="customer-dialog-title"
          className="text-lg font-semibold"
        >
          Customer details
        </h2>

        <button
          type="button"
          aria-label="Close customer details"
          onClick={() => dialogRef.current?.close()}
          className="cursor-pointer p-1
                     text-gray-500 hover:bg-gray-100"
        >
          <X size={20} />
        </button>
      </div>

      <div className="my-5 border-t border-gray-200" />

      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center
                        justify-center rounded-full
                        bg-blue-50 font-semibold text-blue-600">
          {customer.firstName[0]}
          {customer.lastName[0]}
        </div>

        <div>
          <h3 className="font-semibold">
            {customer.firstName} {customer.lastName}
          </h3>

          <p className="text-sm text-gray-500">
            Customer #{customer.id}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <Mail size={18} className="text-gray-400" />

          <div>
            <p className="text-xs text-gray-500">Email address</p>

            <a
              href={`mailto:${customer.email}`}
              className="text-sm font-medium hover:text-blue-600"
            >
              {customer.email}
            </a>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Phone size={18} className="text-gray-400" />

          <div>
            <p className="text-xs text-gray-500">Phone number</p>

            <a
              href={`tel:${customer.phone}`}
              className="text-sm font-medium hover:text-blue-600"
            >
              {customer.phone}
            </a>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <MapPin size={18} className="text-gray-400" />

          <div>
            <p className="text-xs text-gray-500">Address</p>

            <p className="text-sm font-medium">
              {customer.address}
            </p>
          </div>
        </div>
      </div>

      
    </dialog>
  );
}