import type { CustomerRequest } from "../customers/types";

export type OrderState =
  | "NEW"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface Order {
  id: number;
  title: string;
  description: string;
  orderState: OrderState;
  customerId: number;
  employeeId: number | null;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface CreateOrderRequest {
  title: string;
  description: string;
  customer: CustomerRequest;
}