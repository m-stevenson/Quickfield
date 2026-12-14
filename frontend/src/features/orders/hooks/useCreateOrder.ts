import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../../auth/context/AuthContext";
import { createOrder } from "../api/ordersApi";
import { createMockOrder } from "../mock/mockOrders";
import type { CreateOrderRequest } from "../types";

export function useCreateOrder() {
  const { isPreviewMode } = useAuth();

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CreateOrderRequest) => {
      if (isPreviewMode) {
        return createMockOrder(request);
      }

      return createOrder(request);
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["all-orders"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["my-orders"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["all-customers"],
        }),
      ]);
    },
  });
}