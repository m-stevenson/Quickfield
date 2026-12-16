import { apiRequest } from "../../../api/client";
import type { Order, OrderState, Page, CreateOrderRequest } from "../types";
import type { CustomerResponse } from "../../customers/types";

export function getMyOrders(
  token: string,
  page: number = 0,
  size: number = 10,
): Promise<Page<Order>> {
  return apiRequest<Page<Order>>(
    `orders/my?page=${page}&size=${size}`,
    {},
    token,
  );
}

export function getAllOrders(
  token: string,
  page: number = 0,
  size: number = 10,
  state?: OrderState,
): Promise<Page<Order>> {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
    sort: "id,desc",
  });

  if (state) {
    params.set("state", state);
  }

  return apiRequest<Page<Order>>(
    `orders?${params.toString()}`,
    {},
    token,
  );
}

export function assignOrder(
  token: string,
  orderId: number,
  employeeId: number,
) {
  return apiRequest(
    `orders/${orderId}/assign`,
    {
      method: "PATCH",
      body: JSON.stringify({ employeeId }),
    },
    token,
  );
}

export function createOrder(
  request: CreateOrderRequest
): Promise<Order> {
  return apiRequest<Order>("orders/public", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function getOrderCustomer(
  token: string,
  orderId: number
): Promise<CustomerResponse>{
  return apiRequest<CustomerResponse>(
    `orders/${orderId}/customer`,
    {},
    token
  );
}