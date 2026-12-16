import { UserRound, Mail, Phone, MapPin } from "lucide-react";
import { useOrderCustomer } from "../hooks/useOrderCustomer";

interface OrderCustomerInfoProps {
  orderId: number;
}

export default function OrderCustomerInfo({
  orderId,
}: OrderCustomerInfoProps) {
  const {
    data: customer,
    isPending,
    isError,
  } = useOrderCustomer(orderId);

  if (isPending) {
    return (
      <p className="text-sm text-gray-500">
        Loading customer information...
      </p>
    );
  }

  if (isError || !customer) {
    return (
      <p className="text-sm text-red-600">
        Unable to retrieve customer information.
      </p>
    );
  }

  return (
    <section className="flex min-w-0 flex-col gap-4">
      <h3 className="font-semibold">
        Customer information
      </h3>

      <div className="flex items-start gap-3">
        <UserRound
          size={18}
          className="mt-0.5 shrink-0 text-gray-400"
        />

        <div className="min-w-0">
          <p className="text-xs text-gray-500">
            Customer
          </p>

          <p className="wrap-break-word text-sm font-medium">
            {customer.firstName} {customer.lastName}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <Mail
          size={18}
          className="mt-0.5 shrink-0 text-gray-400"
        />

        <div className="min-w-0">
          <p className="text-xs text-gray-500">
            Email address
          </p>

          <a
            href={`mailto:${customer.email}`}
            className="break-all text-sm font-medium hover:text-blue-600"
          >
            {customer.email}
          </a>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <Phone
          size={18}
          className="mt-0.5 shrink-0 text-gray-400"
        />

        <div className="min-w-0">
          <p className="text-xs text-gray-500">
            Phone number
          </p>

          <a
            href={`tel:${customer.phone}`}
            className="wrap-break-word text-sm font-medium hover:text-blue-600"
          >
            {customer.phone}
          </a>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <MapPin
          size={18}
          className="mt-0.5 shrink-0 text-gray-400"
        />

        <div className="min-w-0">
          <p className="text-xs text-gray-500">
            Address
          </p>

          <p className="wrap-break-word text-sm font-medium">
            {customer.address}
          </p>
        </div>
      </div>
    </section>
  );
}