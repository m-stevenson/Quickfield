import type { Order, OrderState, Page, CreateOrderRequest } from "../types";
import { mockCustomers } from "../../customers/mock/mockCustomers";
import type { CustomerResponse } from "../../customers/types";

export const mockOrders: Order[] = [
  {
    id: 101,
    title: "Kitchen faucet repair",
    description: "Water leaking underneath the kitchen sink",
    orderState: "ASSIGNED",
    customerId: 1,
    employeeId: 1,
  },
  {
    id: 102,
    title: "Heating system inspection",
    description: "Heating system is not maintaining temperature",
    orderState: "IN_PROGRESS",
    customerId: 2,
    employeeId: 1,
  },
  {
    id: 103,
    title: "Bathroom sink replacement",
    description: "Replace the damaged bathroom sink",
    orderState: "COMPLETED",
    customerId: 3,
    employeeId: 1,
  },
  {
    id: 104,
    title: "Electrical panel inspection",
    description: "Inspect electrical panel for recurring outages",
    orderState: "NEW",
    customerId: 3,
    employeeId: null,
  },
  {
    id: 105,
    title: "Water heater replacement",
    description: "Replace existing defective water heater",
    orderState: "ASSIGNED",
    customerId: 5,
    employeeId: 2,
  },
  {
    id: 106,
    title: "Exterior pipe repair",
    description: "Repair damaged exterior water pipe",
    orderState: "NEW",
    customerId: 4,
    employeeId: null,
  },
  {
    id: 107,
    title: "Air conditioning maintenance",
    description: "Perform seasonal maintenance",
    orderState: "IN_PROGRESS",
    customerId: 3,
    employeeId: 3,
  },
  {
    id: 108,
    title: "Drain inspection",
    description: "Inspect clogged drain in powder room",
    orderState: "NEW",
    customerId: 1,
    employeeId: null,
  },
  {
    id: 109,
    title: "Bathroom faucet repair",
    description: "Water leaking in bathtub",
    orderState: "ASSIGNED",
    customerId: 2,
    employeeId: 1,
  },
  {
    id: 110,
    title: "A/C system inspection",
    description: "A/C system is not cooling",
    orderState: "IN_PROGRESS",
    customerId: 4,
    employeeId: 1,
  },
  {
    id: 111,
    title: "Bathroom sink replacement",
    description: "Replace the damaged bathroom sink",
    orderState: "COMPLETED",
    customerId: 4,
    employeeId: 1,
  },
  {
    id: 112,
    title: "Light bulb inspection",
    description: "Inspect light bulb for recurring outages",
    orderState: "NEW",
    customerId: 2,
    employeeId: null,
  },
  {
    id: 113,
    title: "Water heater replacement",
    description: "Replace existing defective water heater",
    orderState: "ASSIGNED",
    customerId: 1,
    employeeId: 2,
  },
  {
    id: 114,
    title: "Exterior drain repair",
    description: "Repair damaged exterior water pipe",
    orderState: "NEW",
    customerId: 3,
    employeeId: null,
  },
  {
    id: 115,
    title: "Air conditioning maintenance",
    description: "Perform seasonal cleaning",
    orderState: "IN_PROGRESS",
    customerId: 2,
    employeeId: 3,
  },
  {
    id: 116,
    title: "Drain inspection",
    description: "Customer cancelled the appointment",
    orderState: "CANCELLED",
    customerId: 1,
    employeeId: null,
  },
];

export function getMockOrdersPage(
  page: number = 0,
  size: number = 10,
  state?: OrderState,
  employeeId?: number,
): Page<Order> {
  const filteredOrders = mockOrders
    .filter((order) => !state || order.orderState === state)
    .filter(
      (order) => employeeId === undefined || order.employeeId === employeeId,
    )
    .sort((a, b) => b.id - a.id);

  return {
    content: filteredOrders.slice(page * size, (page + 1) * size),
    totalElements: filteredOrders.length,
    totalPages: Math.ceil(filteredOrders.length / size),
    number: page,
    size,
  };
}

export const mockOrdersPage = getMockOrdersPage(0, 10, undefined, 1);

export function createMockOrder(request: CreateOrderRequest): Order {
  const existingCustomer = mockCustomers.find(
    (customer) => customer.email === request.customer.email,
  );

  // Create customer if they don't already exist
  const customer: CustomerResponse = existingCustomer ?? {
    id: Math.max(0, ...mockCustomers.map((customer) => customer.id)) + 1,
    ...request.customer,
  };

  if (!existingCustomer) {
    mockCustomers.unshift(customer);
  }

  const orderId = Math.max(0, ...mockOrders.map((order) => order.id)) + 1;

  const order: Order = {
    id: orderId,
    title: request.title,
    description: request.description,
    orderState: "NEW",
    customerId: customer.id,
    employeeId: null,
  };

  mockOrders.unshift(order);

  return order;
}

export function getMockOrderCustomer(orderId: number): CustomerResponse {
  const order = mockOrders.find((order) => order.id === orderId);

  if (!order) {
    throw new Error(`Order #${orderId} not found`);
  }

  const customer = mockCustomers.find(
    (customer) => customer.id === order.customerId,
  );

  if (!customer) {
    throw new Error(
      `Customer #${order.customerId} not found for order #${orderId}`,
    );
  }

  return customer;
}
