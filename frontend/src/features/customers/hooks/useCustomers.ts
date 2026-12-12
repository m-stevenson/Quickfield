import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { getCustomers } from "../api/customersApi";
import { mockCustomers } from "../mock/mockCustomers";
import type { CustomersPageResponse } from "../types";

export function useCustomers(page: number = 0, size: number = 10) {
  const { token, isPreviewMode, employee } = useAuth();

  return useQuery<CustomersPageResponse>({
    queryKey: [
      "customers",
      isPreviewMode ? "preview" : "authenticated",
      employee?.id,
      employee?.role,
      page,
      size,
    ],

    queryFn: async () => {
      if (isPreviewMode) {
        const sortedCustomers = [...mockCustomers].sort(
          (a, b) =>
            a.lastName.localeCompare(b.lastName) || a.id - b.id
        );

        return {
          content: sortedCustomers.slice(
            page * size,
            (page + 1) * size
          ),
          totalElements: sortedCustomers.length,
          totalPages: Math.ceil(sortedCustomers.length / size),
          number: page,
          size,
        };
      }

      if (!token) {
        throw new Error("Authentication required");
      }

      return getCustomers(token, page, size);
    },

    enabled:
      employee?.role === "ADMIN" &&
      (isPreviewMode || !!token),

    placeholderData: keepPreviousData,

    staleTime: 1000 * 60 * 5,
  });
}