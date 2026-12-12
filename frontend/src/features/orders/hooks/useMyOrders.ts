import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { getMyOrders } from "../api/ordersApi";
import { mockOrdersPage } from "../mock/mockOrders";

export function useMyOrders(page: number = 0) {
  const { token, isPreviewMode, employee } = useAuth();

  return useQuery({
    queryKey: [
      "my-orders",
      isPreviewMode ? "preview" : employee?.id,
      page,
    ],

    queryFn: () => {
      if (isPreviewMode) {
        return Promise.resolve(mockOrdersPage);
      }

      if (!token) {
        throw new Error("Authentication required");
      }

      return getMyOrders(token, page, 10);
    },

    enabled: isPreviewMode || !!token,
  });
}