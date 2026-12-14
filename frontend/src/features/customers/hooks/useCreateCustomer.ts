import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../../auth/context/AuthContext";
import { createCustomer } from "../api/customersApi";
import { createMockCustomer } from "../mock/mockCustomers";
import type { CreateCustomerRequest } from "../types";

export function useCreateCustomer() {
  const { token, isPreviewMode } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CreateCustomerRequest) => {
      if (isPreviewMode) {
        return createMockCustomer(request);
      }

      if (!token) {
        throw new Error("Not authenticated");
      }

      return createCustomer(token, request);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["customers"],
      });
    },
  });
}