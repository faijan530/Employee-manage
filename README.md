# Employee & Leave Management System (ELMS)

A RESTful backend API built with **Java 21**, **Spring Boot 3.5**, **Spring Security (JWT)**, and **PostgreSQL** to manage employee records, annual leave balances, and manager-scoped leave approvals.

## Features

- **JWT Authentication & RBAC** — Stateless Bearer token auth with BCrypt password hashing and three roles: `ADMIN`, `MANAGER`, and `EMPLOYEE`.
- **Employee Management** — Admin onboarding (auto-provisions annual `CASUAL`, `SICK`, and `EARNED` leave balances), profile updates, manager assignment, pagination/filtering, and soft deactivation.
- **Leave Management** — Balance lookup by year, leave request submission with date/year/overlap/balance checks, personal leave history, and pending-only cancellation.
- **Leave Approval Workflow** — Manager-scoped pending queue, atomic balance deduction on approval using pessimistic locking (`PESSIMISTIC_WRITE`), and rejection with a mandatory reason.
- **API Docs & Validation** — Bean Validation, centralized error handling (`@RestControllerAdvice`), Flyway migrations, and interactive OpenAPI/Swagger UI.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Language & Runtime | Java 21 |
| Framework | Spring Boot 3.5.3 (Web, Data JPA, Security, Validation) |
| Authentication | JWT (`jjwt` 0.12.6), BCrypt |
| Database | PostgreSQL (H2 in PostgreSQL mode for tests) |
| Migrations | Flyway |
| API Documentation | Springdoc OpenAPI / Swagger UI 2.8.9 |
| Testing | JUnit 5, Mockito, MockMvc |
| Build Tool | Maven (`mvnw`) |

## Project Structure

```text
src/main/java/com/elms
├── config/       # Security & OpenAPI configuration
├── controller/   # REST controllers (Auth, Department, Employee, Leave)
├── dto/          # Request/response records and API wrapper DTOs
├── entity/       # JPA entities with audit timestamps
├── enums/        # Role, LeaveType, LeaveStatus
├── exception/    # Custom exceptions & global exception handler
├── mapper/       # Entity-to-DTO mappers
├── repository/   # Spring Data JPA repositories
├── security/     # JWT provider, filter, user details & handlers
└── service/      # Business logic & transactional workflows

src/main/resources
├── application.yml
└── db/migration/ # Flyway schema (V1) & seed data (V2)

docs/PRD.md       # Product Requirements Document
```

## Database Schema

- `users` — Credentials, role, active status
- `departments` — Department directory (`ENG`, `HR`, `FIN`, `OPS`)
- `employees` — Profile, department, self-referencing manager link
- `leave_balances` — Per-employee annual quotas (`CASUAL: 12`, `SICK: 10`, `EARNED: 15`)
- `leave_requests` — Requests, statuses (`PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`), reviewer & rejection reason

## Getting Started

### Prerequisites
- JDK 21+
- PostgreSQL 15+

### Environment Variables
Copy `.env.example` to `.env` and fill in your database and JWT values:

```env
DB_URL=jdbc:postgresql://localhost:5432/elms_db?sslmode=require
DB_USERNAME=postgres
DB_PASSWORD=your_password
JWT_SECRET=your-secret-key-at-least-32-characters-long
JWT_EXPIRATION_MS=86400000
SERVER_PORT=8080
```

### Run the Application
```bash
# Linux / macOS
./mvnw spring-boot:run

# Windows PowerShell
.\mvnw.cmd spring-boot:run
```

Flyway runs automatically on startup and seeds departments plus an initial admin account (`admin@elms.com`).

### API Docs
- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs`

## API Endpoints

All endpoints are prefixed with `/api/v1`.

### Auth
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/auth/me` | Authenticated | Current user profile |

### Departments
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/departments` | Authenticated | List all departments |
| `GET` | `/departments/{id}` | Authenticated | Get department by ID |

### Employees
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/employees` | `ADMIN` | Create employee & initialize leave balances |
| `GET` | `/employees` | `ADMIN` | List employees (paginated, filterable) |
| `GET` | `/employees/me` | Authenticated | Current employee profile |
| `GET` | `/employees/team` | `MANAGER` | List direct reports |
| `GET` | `/employees/{id}` | Admin / Team / Self | Get employee details |
| `PUT` | `/employees/{id}` | `ADMIN` | Update employee details |
| `PATCH` | `/employees/{id}/manager` | `ADMIN` | Assign or update manager |
| `PATCH` | `/employees/{id}/deactivate` | `ADMIN` | Soft deactivate employee & user |

### Leave Balances
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/leave-balances/me` | Authenticated | Own leave balances (`?year=`) |
| `GET` | `/leave-balances/employee/{employeeId}` | Admin / Team / Self | Employee leave balances (`?year=`) |

### Leave Requests & Approvals
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/leaves` | Authenticated | Submit leave request |
| `GET` | `/leaves/me` | Authenticated | Own leave history (`?status=`) |
| `GET` | `/leaves/{id}` | Admin / Team / Owner | Get leave request by ID |
| `PATCH` | `/leaves/{id}/cancel` | Owner | Cancel a `PENDING` request |
| `GET` | `/leaves/team/pending` | `MANAGER` | Direct reports' pending requests |
| `PATCH` | `/leaves/{id}/approve` | `MANAGER` | Approve request & deduct balance |
| `PATCH` | `/leaves/{id}/reject` | `MANAGER` | Reject request with reason |

## Running Tests

Tests run against an in-memory H2 database in PostgreSQL mode with Flyway enabled — no external database is required.

```bash
# Linux / macOS
./mvnw test

# Windows PowerShell
.\mvnw.cmd test
```

Test coverage includes unit tests (`AuthServiceTest`, `EmployeeServiceTest`, `LeaveRequestServiceTest`), context load check, and an end-to-end MockMvc workflow test (`ElmsWorkflowIntegrationTest`).
