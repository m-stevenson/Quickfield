import type { Employee } from "../types";
import type { Page } from "../../orders/types";

export const mockEmployees: Employee[] = [
  {
    id: 1,
    firstName: "James",
    lastName: "Wilson",
    email: "james@example.com",
    phone: "519-555-0101",
    role: "EMPLOYEE",
  },
  {
    id: 2,
    firstName: "Michael",
    lastName: "Brown",
    email: "michael@example.com",
    phone: "519-555-0102",
    role: "EMPLOYEE",
  },
  {
    id: 3,
    firstName: "Sarah",
    lastName: "Miller",
    email: "sarah@example.com",
    phone: "519-555-0103",
    role: "EMPLOYEE",
  },
  {
    id: 4,
    firstName: "Emily",
    lastName: "Davis",
    email: "emily@example.com",
    phone: "519-555-0104",
    role: "MANAGER",
  },
  {
    id: 5,
    firstName: "Daniel",
    lastName: "Taylor",
    email: "daniel@example.com",
    phone: "519-555-0105",
    role: "ADMIN",
  },
];

export function getMockEmployeesPage(
  page: number = 0,
  size: number = 10,
): Page<Employee> {
  const employees = [...mockEmployees].sort(
    (a, b) => a.id - b.id,
  );

  return {
    content: employees.slice(page * size, (page + 1) * size),
    totalElements: employees.length,
    totalPages: Math.ceil(employees.length / size),
    number: page,
    size,
  };
}