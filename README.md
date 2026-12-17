<h1>Quickfield</h1>

<p>
  A full-stack workforce and service order management application
</p>

![CI](https://github.com/m-stevenson/quickfield/actions/workflows/ci.yml/badge.svg)

![Java](https://img.shields.io/badge/Java-25-orange)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F)
![React](https://img.shields.io/badge/React-20232A)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1)
![Docker](https://img.shields.io/badge/Docker-2496ED)

<p>
  <a href="https://quickfield.vercel.app/login">Live Demo</a> ·
  <a href="#features">Features</a> ·
  <a href="#system-architecture">Architecture</a> ·
  <a href="#getting-started">Getting Started</a>
</p>

<p>
  <img src="./docs/images/quickfield-desktop.jpg" width="900"
    alt="Quickfield desktop dashboard" />
</p>

<details>
  <summary>View API Endpoints</summary>

  <h3>Auth Endpoints</h3>
  
  | Method | Endpoint | Description |
  |--------|----------|-------------|
  | POST | /auth/login | Login |
  | POST | /auth/register | Register |
  | GET | /auth/me | Get logged-in user's name |

  <h3>Employee Endpoints</h3>
  
  | Method | Endpoint | Description |
  |--------|----------|-------------|
  | GET | /employees | Retrieve all employees |
  | POST | /employees | Create an employee |
  | PUT | /employees/{employeeId} | Update an employee |
  | PUT | /employees/{employeeId}/role | Update an employee's role |
  | GET | /employees/me | Retrieve currently authenticated employee's details |
  | DELETE | /employees/{employeeId} | Delete an employee |

  <h3>Customer Endpoints</h3>
  
  | Method | Endpoint | Description |
  |--------|----------|-------------|
  | GET | /customers | Retrieve all customers |
  | POST | /customers | Create a customer |
  | GET | /customers/{customerId} | Get a customer by id |
  | PATCH | /customers/{customerId} | Update a customer |

  <h3>Order Endpoints</h3>
  
  | Method | Endpoint | Description |
  |--------|----------|-------------|
  | GET | /orders | Retrieve all orders |
  | POST | /orders/public | Create an order |
  | PATCH | /orders/{orderId}/assign | Assign an order to an employee |
  | PUT | /orders/{orderId} | Update an order |
  | PUT | /orders/{orderId}/status | Update an order's status |
  | GET | /orders/my | Get orders for current logged-in employee |
  | GET | /orders/{orderId}/customer | Get an order's customer details |
  | DELETE | /orders/{orderId} | Cancel an order |
  
</details>

```mermaid
flowchart TD
    A[React + TypeScript Frontend]

    A -->|Demo Mode| B[Mock Data]
    A -->|Development Mode| C[Spring Boot API]

    C --> D[Controller Layer]
    D --> E[Service Layer]
    E --> F[JPA Repository Layer]
    F --> G[(PostgreSQL)]
```
