import type {
  CustomerResponse,
  CustomersPageResponse,
  CreateCustomerRequest,
} from "../types";
import { apiRequest } from "../../../api/client";

export async function getCustomers(
  token: string,
  page: number = 0,
  size: number = 10,
): Promise<CustomersPageResponse> {
  const response = await fetch(
    `/api/customers?page=${page}&size=${size}&sort=lastName,asc&sort=id,asc`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Unable to retrieve customers");
  }

  return response.json();
}

export async function getCustomerById(
  token: string,
  customerId: number,
): Promise<CustomerResponse> {
  const response = await fetch(`/api/customers/${customerId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Unable to retrieve customer");
  }

  return response.json();
}

export function createCustomer(
  token: string,
  request: CreateCustomerRequest,
): Promise<CustomerResponse> {
  return apiRequest<CustomerResponse>("customers", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  });
}
