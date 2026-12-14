import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { createEmployee } from "../api/employeesApi";
import { createMockEmployee } from "../mock/mockEmployees";
import type { CreateEmployeeRequest } from "../types";

export function useCreateEmployee() {
  const { token, isPreviewMode } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CreateEmployeeRequest) => {
      if (isPreviewMode) {
        return createMockEmployee(request);
      }

      if (!token) {
        throw new Error("Not authenticated");
      }

      return createEmployee(token, request);
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["employees"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["assignable-employees"],
        }),
      ]);
    },
  });
}