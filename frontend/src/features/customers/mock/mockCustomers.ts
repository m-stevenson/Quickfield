import type { CreateCustomerRequest, CustomerResponse } from "../types";
import type { Page } from "../../orders/types";

export const mockCustomers: CustomerResponse[] = [
  {
    id: 1,
    firstName: "James",
    lastName: "Wilson",
    email: "james@example.com",
    phone: "519-555-0101",
    address: "123 Maple Avenue",
  },
  {
    id: 2,
    firstName: "Sarah",
    lastName: "Miller",
    email: "sarah@example.com",
    phone: "519-555-0102",
    address: "84 Oak Street",
  },
  {
    id: 3,
    firstName: "Michael",
    lastName: "Brown",
    email: "michael@example.com",
    phone: "519-555-0103",
    address: "26 Cedar Lane",
  },
  {
    id: 4,
    firstName: "Emily",
    lastName: "Davis",
    email: "emily@example.com",
    phone: "519-555-0104",
    address: "42 King Street",
  },
  {
    id: 5,
    firstName: "Daniel",
    lastName: "Taylor",
    email: "daniel@example.com",
    phone: "519-555-0105",
    address: "15 Wellington Street",
  },
];

export function createMockCustomer(
  request: CreateCustomerRequest,
): CustomerResponse {
  const existingCustomer = mockCustomers.find(
    (customer) => customer.email === request.email,
  );

  if (existingCustomer) {
    throw new Error("A customer with this email already exists.");
  }

  const customerId =
    Math.max(0, ...mockCustomers.map((customer) => customer.id)) + 1;

  const customer: CustomerResponse = {
    id: customerId,
    firstName: request.firstName,
    lastName: request.lastName,
    email: request.email,
    phone: request.phone,
    address: request.address,
  };

  mockCustomers.unshift(customer);

  return customer;
}

export function getMockCustomersPage(
  page = 0,
  size = 10
): Page<CustomerResponse> {
  const start = page * size;
  const end = start + size;

  return {
    content: mockCustomers.slice(start, end),
    size,
    number: page,
    totalElements: mockCustomers.length,
    totalPages: Math.ceil(mockCustomers.length / size),
  };
}