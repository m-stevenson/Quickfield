import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { assignOrder } from "../api/ordersApi";
import { mockOrders } from "../mock/mockOrders";

interface AssignOrderRequest {
  orderId: number;
  employeeId: number;
}

export function useAssignOrder() {
  const { token, isPreviewMode, employee } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      employeeId,
    }: AssignOrderRequest) => {
      if (
        employee?.role !== "MANAGER" &&
        employee?.role !== "ADMIN"
      ) {
        throw new Error("Permission denied");
      }

      if (isPreviewMode) {
        const index = mockOrders.findIndex(
          (order) => order.id === orderId,
        );

        if (index === -1) {
          throw new Error("Order not found");
        }

        mockOrders[index] = {
          ...mockOrders[index],
          employeeId,
          orderState: "ASSIGNED",
        };

        return;
      }

      if (!token) {
        throw new Error("Authentication required");
      }

      await assignOrder(token, orderId, employeeId);
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["all-orders"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["my-orders"],
        }),
      ]);
    },
  });
}