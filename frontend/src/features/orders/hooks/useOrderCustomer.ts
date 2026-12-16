import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";

import { getOrderCustomer } from "../api/ordersApi";
import { getMockOrderCustomer } from "../mock/mockOrders";

export function useOrderCustomer(orderId: number) {
  const { employee, token, isPreviewMode } = useAuth();

  return useQuery({
    queryKey: [
      "order-customer",
      isPreviewMode ? "preview" : "authenticated",
      employee?.id,
      employee?.role,
      orderId,
    ],

    queryFn: async () => {
      if (isPreviewMode) {
        return getMockOrderCustomer(orderId);
      }

      if (!token) {
        throw new Error("Not authenticated");
      }

      return getOrderCustomer(token, orderId);
    },

    enabled:
      !!employee &&
      orderId > 0 &&
      (isPreviewMode || !!token),
  });
}