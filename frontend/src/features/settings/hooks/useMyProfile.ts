import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { getMyProfile } from "../../employees/api/employeesApi";

export function useMyProfile() {
  const { token, employee, isPreviewMode } = useAuth();

  return useQuery({
    queryKey: [
      "my-profile",
      isPreviewMode ? "preview" : "authenticated",
      employee?.id,
      employee?.role,
    ],

    queryFn: async () => {
      if (isPreviewMode) {
        if (!employee) {
          throw new Error("Preview employee not available");
        }

        return employee;
      }

      if (!token) {
        throw new Error("Authentication required");
      }

      return getMyProfile(token);
    },

    enabled: isPreviewMode ? !!employee : !!token,
    staleTime: 1000 * 60 * 5,
  });
}
