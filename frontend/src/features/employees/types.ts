import type { Role } from "../auth/types";

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: Role;
}

export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
}