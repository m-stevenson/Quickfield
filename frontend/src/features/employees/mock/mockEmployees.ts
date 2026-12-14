import type { CreateEmployeeRequest, Employee } from "../types";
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

export function getMockEmployeesPage(page = 0, size = 10): Page<Employee> {
  const start = page * size;
  const end = start + size;

  return {
    content: mockEmployees.slice(start, end),
    size,
    number: page,
    totalElements: mockEmployees.length,
    totalPages: Math.ceil(mockEmployees.length / size),
  };
}

export function createMockEmployee(request: CreateEmployeeRequest): Employee {
  const existingEmployee = mockEmployees.find(
    (employee) => employee.email === request.email,
  );

  if (existingEmployee) {
    throw new Error("An employee with this email already exists.");
  }

  const employeeId =
    Math.max(0, ...mockEmployees.map((employee) => employee.id)) + 1;

  const employee: Employee = {
    id: employeeId,
    firstName: request.firstName,
    lastName: request.lastName,
    email: request.email,
    phone: request.phone,
    role: "EMPLOYEE",
  };

  mockEmployees.unshift(employee);

  return employee;
}
