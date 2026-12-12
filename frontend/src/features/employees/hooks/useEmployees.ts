import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { getEmployees } from "../api/employeesApi";
import { getMockEmployeesPage } from "../mock/mockEmployees";

export function useEmployees(
  page: number = 0,
  size: number = 10,
) {
  const { token, employee, isPreviewMode } = useAuth();

  const canViewEmployees =
    employee?.role === "MANAGER" ||
    employee?.role === "ADMIN";

  return useQuery({
    queryKey: [
      "employees",
      isPreviewMode ? "preview" : "authenticated",
      employee?.id,
      employee?.role,
      page,
      size,
    ],

    queryFn: async () => {
      if (isPreviewMode) {
        return getMockEmployeesPage(page, size);
      }

      if (!token) {
        throw new Error("Authentication required");
      }

      return getEmployees(token, page, size);
    },

    enabled:
      canViewEmployees && (isPreviewMode || !!token),

    staleTime: 1000 * 60 * 5,
  });
}