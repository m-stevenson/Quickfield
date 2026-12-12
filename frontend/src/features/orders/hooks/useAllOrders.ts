import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { getAllOrders } from "../api/ordersApi";
import { getMockOrdersPage } from "../mock/mockOrders";
import type { OrderState } from "../types";

export function useAllOrders(
  page: number = 0,
  size: number = 10,
  state?: OrderState,
) {
  const { token, isPreviewMode, employee } = useAuth();

  const canViewAllOrders =
    employee?.role === "MANAGER" ||
    employee?.role === "ADMIN";

  return useQuery({
    queryKey: [
      "all-orders",
      isPreviewMode ? "preview" : "authenticated",
      employee?.id,
      employee?.role,
      page,
      size,
      state,
    ],

    queryFn: async () => {
      if (isPreviewMode) {
        return getMockOrdersPage(page, size, state);
      }

      if (!token) {
        throw new Error("Authentication required");
      }

      return getAllOrders(token, page, size, state);
    },

    enabled:
      canViewAllOrders && (isPreviewMode || !!token),

    staleTime: 1000 * 60,
  });
}