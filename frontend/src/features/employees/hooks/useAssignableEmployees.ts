import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { getEmployees } from "../api/employeesApi";
import { mockEmployees } from "../mock/mockEmployees";
import type { Employee } from "../types";

export function useAssignableEmployees(canManageOrders: boolean = true) {
  const { token, isPreviewMode, employee } = useAuth();

  const hasPermission =
    employee?.role === "MANAGER" || employee?.role === "ADMIN";

  return useQuery({
    queryKey: [
      "assignable-employees",
      isPreviewMode ? "preview" : "authenticated",
      employee?.id,
      employee?.role,
    ],

    queryFn: async () => {
      if (isPreviewMode) {
        return [...mockEmployees];
      }

      if (!token) {
        throw new Error("Authentication required");
      }

      const employees: Employee[] = [];
      let page = 0;

      do {
        const response = await getEmployees(token, page, 50);

        employees.push(...response.content);

        page++;

        if (page >= response.totalPages) {
          break;
        }
      // eslint-disable-next-line no-constant-condition
      } while (true);

      return employees;
    },

    enabled: canManageOrders && hasPermission && (isPreviewMode || !!token),

    staleTime: 1000 * 60 * 5,
  });
}
