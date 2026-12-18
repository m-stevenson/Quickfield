<h1>Quickfield</h1>

<p>
  A full-stack workforce and service order management application that enables businesses to manage
  employees, customers, and orders through a centralized dashboard.

  Managers and admins can assign orders and track progress, while employees can view and manage their
  assigned orders.
</p>

![CI](https://github.com/m-stevenson/quickfield/actions/workflows/ci.yml/badge.svg)

![Java](https://img.shields.io/badge/Java-25-orange)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F)
![React](https://img.shields.io/badge/React-20232A)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1)
![Docker](https://img.shields.io/badge/Docker-2496ED)

<p>
  <a href="https://quickfield.vercel.app/login">Live Demo</a>
  <a href="#features">Features</a> ·
  <a href="#stack">Stack</a> ·
  <a href="#endpoints">Endpoints</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#security">Security</a> ·
  <a href="#documentation">API Documentation</a> ·
  <a href="#testing">Testing</a> ·
  <a href="#ci">CI/CD</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#deployment">Deployment</a>
</p>

<p>
  <img src="./docs/images/quickfield-desktop.jpg" width="900"
    alt="Quickfield desktop dashboard" />
</p>

<h2 id="features">Features</h2>
<h4>Workforce Management</h4>
<ul>
  <li>Create, update, and delete employees</li>
  <li>Manage employee roles and permissions</li>
  <li>Assign orders to employees</li>
</ul>

<h4>Customer Management</h4>
<ul>
  <li>Create and update customers</li>
  <li>Associate existing or new customers with orders</li>
  <li>Retrieve customer information and order details</li>
</ul>

<h4>Order Management</h4>
<ul>
  <li>Create, update, assign, cancel orders</li>
  <li>Track orders through different states</li>
  <li>Filter orders by state</li>
  <li>View orders assigned to an employee</li>
  <li>Retrieve paginated data</li>
</ul>

<h4>Authentication and Authorization</h4>
<ul>
  <li>JWT authentication</li>
  <li>BCrypt hashing</li>
  <li>Role-based access with Spring Security</li>
  <li>Protected frontend routes and role-based dashboards</li>
</ul>

<h4>UI/UX</h4>
<ul>
  <li>Responsive desktop and mobile UI</li>
  <li>State management with TanStack Query</li>
  <li>Public demo mode with simulated application functionality</li>
</ul>

<h4>Role-based access control</h4>

| Permission | Employee | Manager | Admin |
|--------|----------|-------------|-------------|
| View assigned orders | ✓ | ✓ | ✓ |
| View all orders | - | ✓ | ✓ |
| Create orders | - | ✓ | ✓ |
| Assign employee | - | ✓ | ✓ |
| Manage employees | - | ✓ | ✓ |
| Manage customers | - | - | ✓ |

<h2 id="stack">Tech Stack</h2>
<p><b>Backend: </b> Java, Spring Boot, JPA, Hibernate </p>
<p><b>Frontend: </b> React, TypeScript, Vite, TailwindCSS </p>
<p><b>State Management: </b> TanStack Query, React Context </p>
<p><b>Database: </b> PostgreSQL </p>
<p><b>Testing: </b> JUnit, Testcontainers, Mockito, Mockmvc </p>
<p><b>Security: </b> JWT, BCrypt, Spring Security </p>
<p><b>Build Tools: </b> Gradle, npm </p>
<p><b>Infrastructure: </b> Docker, GitHub Actions, Vercel </p>

<h2 id="endpoints">Endpoints</h2>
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

<h2 id="architecture">Architecture</h2>

```mermaid
flowchart TD
    A[React + TypeScript Frontend]

    A -->|Demo Mode| B[Mock Data]
    A -->|REST API| C[Spring Security]

    C --> D[Controller Layer]
    D --> E[Service Layer]
    E --> F[Repository Layer]
    F --> G[(PostgreSQL)]
```

<h2>Database Design</h2>

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    EMPLOYEE o|--o{ ORDER : assigned

    CUSTOMER {
        long id PK
        string firstName
        string lastName
        string email
        string phone
        string address
    }

    EMPLOYEE {
        long id PK
        string firstName
        string lastName
        string email
        string password
        string role
    }

    ORDER {
        long id PK
        long customerId FK
        long assignedEmployeeId FK
        string title
        string description
        string orderState
    }
```

<h2 id="security">Security</h2>
<p>Quickfield uses stateless authentication and role-based authorization</p>
<ul>
  <li>JWT tokens authenticate subsequent API requests</li>
  <li>BCrypt hashes employee passwords before database storage</li>
  <li>Backend authorization restricts protected endpoints according
  to employee roles</li>
  <li>DTOs separate API responses from internal persistence entities</li>
  <li>Frontend route protection provides role-specific navigation
  and dashboard access</li>
  <li>The publicly deployed demo operates independently of the
  backend and database</li>
</ul>

<h2 id="documentation">API Documentation</h2>
<p>The backend exposes a REST API for authentication, employee, customer, and order management</p>

<p>Interactive API documentation is available through Swagger UI when running the backend locally:</p>
<ul>
  <li>Swagger UI: http://localhost:8081/swagger-ui/index.html </li>
  <li>OpenAPI Specification: http://localhost:8081/v3/api-docs </li>
</ul>

<h2 id="testing">Testing</h2>
<h4>Unit Tests</h4>
<ul>
  <li>Service-layer business logic</li>
  <li>Request and response mapping</li>
  <li>Mockito mocks repository interactions</li>
</ul>

<h4>Integration Tests</h4>
<ul>
  <li>Repository queries and entity relationships</li>
  <li>Database persistence and pagination</li>
  <li>Service-layer interactions with PostgreSQL</li>
  <li>REST API requests and responses with Mockmvc</li>
  <li>Authentication and authorization</li>
</ul>

<h4>Running Tests</h4>
<p>From the backend directory:</p>

```bash
./gradlew test
```

<p>Docker must be running for Testcontainers</p>

<h2 id="ci">CI/CD</h2>
<p>GitHub Actions is used to test before merging changes</p>
<ul>
  <li>Backend dependency installation</li>
  <li>PostgreSQL integration testing with Testcontainers</li>
  <li>Frontend dependency installation</li>
  <li>TypeScript compilation and frontend production build</li>
  <li>Public demo hosted on Vercel which automatically detects and deploys changes</li>
</ul>

<h2 id="getting-started">Getting Started</h2>
<h4>Clone Repository</h4>

```bash
git clone https://github.com/m-stevenson/quickfield.git
cd quickfield
```

<h4>Backend Setup</h4>
<p>Start PostgreSQL container using Docker</p>

```bash
docker compose up -d --build
```

```bash
cd backend
./gradlew bootRun --args='--spring.profiles.active=dev'
```

<p>The backend runs at `http://localhost:8081`</p>

<h4>Frontend Setup</h4>
<p>Open a separate terminal</p>

```bash
cd frontend
npm ci
npm run dev
```

<p>The frontend runs at `http://localhost:5173`</p>

<h4>Demo Mode</h4>
<p>To build the frontend without requiring a backend</p>

```bash
npm run build:demo
```

<h4 id="deployment">Deployment</h4>

<p>The public demo is hosted on Vercel and provides an interactive
preview of Quickfield without requiring access to the backend
or PostgreSQL database</p>

[Quickfield Demo](https://quickfield.vercel.app/login)

<h3>Application Modes</h3>

| Capability | Development Mode | Demo Mode |
|------------|------------------|-----------|
| Spring Boot API | Enabled | Disabled |
| PostgreSQL persistence | Enabled | Disabled |
| Real authentication | Enabled | Simulated |
| Application data | Database | Mock data |
| Order management | Supported | Simulated |
| Employee management | Supported | Simulated |
| Customer management | Supported | Simulated |

<p>This approach allows visitors to explore the application's
functionality while preventing unauthorized database access,
unrestricted API usage, and unnecessary backend hosting costs</p>
