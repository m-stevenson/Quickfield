import { apiRequest } from "../../../api/client";
import type { Page } from "../../orders/types";
import type { CreateEmployeeRequest, Employee } from "../types";

export function getEmployees(
  token: string,
  page: number = 0,
  size: number = 10,
): Promise<Page<Employee>> {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
    sort: "id,asc",
  });

  return apiRequest<Page<Employee>>(
    `employees?${params.toString()}`,
    {},
    token,
  );
}

export function getEmployeeById(
  token: string,
  employeeId: number,
): Promise<Employee> {
  return apiRequest<Employee>(`employees/${employeeId}`, {}, token);
}

export interface EmployeeProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
}

export async function getMyProfile(token: string): Promise<EmployeeProfile> {
  const response = await fetch("/api/employees/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Unable to retrieve profile");
  }

  return response.json();
}

export async function updateMyProfile(
  token: string,
  request: UpdateProfileRequest,
): Promise<void> {
  const response = await fetch("/api/employees/me", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error("Unable to update profile");
  }
}

export async function createEmployee(
  token: string,
  request: CreateEmployeeRequest,
): Promise<void> {
  const response = await fetch("/api/employees", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error("Unable to create employee");
  }
}
