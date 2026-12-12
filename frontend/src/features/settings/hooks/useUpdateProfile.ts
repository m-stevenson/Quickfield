import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../../auth/context/AuthContext";

import {
  updateMyProfile,
  type EmployeeProfile,
  type UpdateProfileRequest,
} from "../../employees/api/employeesApi";

export function useUpdateProfile() {
  const { token, employee, isPreviewMode } = useAuth();
  const queryClient = useQueryClient();

  const queryKey = [
    "my-profile",
    isPreviewMode ? "preview" : "authenticated",
    employee?.id,
    employee?.role,
  ];

  return useMutation({
    mutationFn: async (request: UpdateProfileRequest) => {
      if (isPreviewMode) {
        return;
      }

      if (!token) {
        throw new Error("Authentication required");
      }

      await updateMyProfile(token, request);
    },

    onSuccess: async (_, request) => {
      queryClient.setQueryData<EmployeeProfile>(queryKey, (previous) =>
        previous ? { ...previous, ...request } : previous,
      );

      if (!isPreviewMode) {
        await queryClient.invalidateQueries({ queryKey });
      }
    },
  });
}
