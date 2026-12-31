# Employee & Leave Management System (ELMS)

A production-minded RESTful backend built with **Java 21**, **Spring Boot 3.5**, **Spring Security (JWT)**, and **PostgreSQL** to manage employee records, annual leave balances, and manager-scoped leave approval workflows.

## Business Problem

Teams relying on spreadsheets and chat threads for leave tracking commonly face:
- **Inaccurate balances** from manual deductions or concurrent approvals.
- **Overlapping requests** when dates aren't validated automatically.
- **Out-of-scope approvals** without team-scoped manager queues.
- **Uncontrolled record edits** without role-restricted onboarding and deactivation.

ELMS replaces ad-hoc tracking with stateless JWT auth, deterministic validation, transactional balance locking, and auditable status transitions (`PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`).

## Features

- **JWT Auth & RBAC** — Stateless Bearer token auth, BCrypt(10) hashing, fail-fast `JWT_SECRET` validation, and three roles (`ADMIN`, `MANAGER`, `EMPLOYEE`).
- **Employee Directory** — Admin onboarding (auto-provisions annual `CASUAL`, `SICK`, and `EARNED` balances), updates, soft deactivation (immediately invalidates existing JWTs), manager assignment with **circular hierarchy prevention**, allowlisted sorting, pagination, and wildcard-safe partial search.
- **Leave Management** — Balance lookup by year, submission with date/single-year/overlap/balance validation, personal history, and pending-only cancellation.
- **Concurrent-Safe Approval Workflow** — Manager-scoped pending queue, **pessimistic write locking** (`PESSIMISTIC_WRITE`) on both the leave request and leave balance rows to prevent double-deduction or negative balances, and rejection with a mandatory reason.
- **Operations & Docs** — Flyway migrations, `@RestControllerAdvice` sanitized error handling, `/actuator/health`, env-based CORS, OpenAPI/Swagger UI, Dockerfile, and JaCoCo test coverage.

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| Language | Java 21 |
| Framework | Spring Boot 3.5.3 (Web, Data JPA, Security, Validation, Actuator) |
| Authentication | JWT (`jjwt` 0.12.6), BCrypt |
| Database | PostgreSQL (Neon-ready) / H2 in PostgreSQL mode for tests |
| Migrations | Flyway |
| API Docs | Springdoc OpenAPI / Swagger UI 2.8.9 |
| Testing & Coverage | JUnit 5, Mockito, MockMvc, JaCoCo 0.8.13 |
| Build & Container | Maven (`mvnw`), Multi-stage Docker (Eclipse Temurin 21 Alpine) |

## Architecture

```mermaid
flowchart LR
    Client["Client / Swagger UI"] --> Security["Spring Security Filter Chain"]
    Security --> JwtFilter["JwtAuthenticationFilter"]
    JwtFilter --> Controller["REST Controllers"]
    Controller --> Service["Service Layer (@Transactional)"]
    Service --> Repo["Spring Data JPA Repositories"]
    Repo --> Jpa["Hibernate / JPA"]
    Jpa --> Db[("PostgreSQL")]
    Db --> Jpa --> Repo --> Service --> Controller --> Client
```

1. `JwtAuthenticationFilter` validates the Bearer JWT signature and expiration, reloads the user to confirm `active = true`, and populates `SecurityContextHolder`.
2. Controllers validate DTOs (`@Valid`) and enforce role access (`@PreAuthorize`).
3. Services apply business rules, ownership checks, and transactional locking.
4. Repositories use `@EntityGraph` to avoid N+1 queries and parameterized JPQL for safe search/filtering.

## Database ER Diagram

```mermaid
erDiagram
    USERS ||--|| EMPLOYEES : "has profile"
    DEPARTMENTS ||--o{ EMPLOYEES : "contains"
    EMPLOYEES |o--o{ EMPLOYEES : "manages"
    EMPLOYEES ||--o{ LEAVE_BALANCES : "owns"
    EMPLOYEES ||--o{ LEAVE_REQUESTS : "submits"
    EMPLOYEES |o--o{ LEAVE_REQUESTS : "reviews"

    USERS {
        bigint id PK
        varchar email UK
        varchar password_hash
        varchar role
        boolean active
        timestamptz created_at
        timestamptz updated_at
    }

    DEPARTMENTS {
        bigint id PK
        varchar name UK
        varchar code UK
        varchar description
        timestamptz created_at
        timestamptz updated_at
    }

    EMPLOYEES {
        bigint id PK
        varchar employee_code UK
        varchar first_name
        varchar last_name
        varchar phone
        varchar designation
        date join_date
        boolean active
        bigint user_id FK, UK
        bigint department_id FK
        bigint manager_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    LEAVE_BALANCES {
        bigint id PK
        bigint employee_id FK
        varchar leave_type
        int leave_year
        int total_days
        int used_days
        bigint version
        timestamptz created_at
        timestamptz updated_at
    }

    LEAVE_REQUESTS {
        bigint id PK
        bigint employee_id FK
        varchar leave_type
        date start_date
        date end_date
        int total_days
        varchar reason
        varchar status
        bigint reviewed_by_id FK
        timestamptz reviewed_at
        varchar rejection_reason
        timestamptz created_at
        timestamptz updated_at
    }
```

Key constraints enforced in `V1__init_schema.sql`: `uk_leave_balance_emp_type_year`, `used_days <= total_days`, `end_date >= start_date`, `total_days > 0`, and `manager_id <> id`.

## Folder Structure

```text
src/main/java/com/elms
├── config/       # Security, CORS & OpenAPI configuration
├── controller/   # REST controllers (Auth, Department, Employee, Leave)
├── dto/          # Request/response Java records & API wrappers
├── entity/       # JPA entities extending BaseAuditEntity
├── enums/        # Role, LeaveType, LeaveStatus
├── exception/    # Custom exceptions & GlobalExceptionHandler
├── mapper/       # Entity-to-DTO mapper components
├── repository/   # Spring Data JPA repositories
├── security/     # JWT provider, filter, properties, user details & handlers
└── service/      # Business logic & transactional workflows

src/main/resources
├── application.yml
├── application-prod.yml
└── db/migration/ # Flyway V1 (schema) & V2 (initial seed data)

Dockerfile
.dockerignore
.env.example
docs/PRD.md
```

## Prerequisites

- **JDK 21+**
- **PostgreSQL 15+** (or a Neon PostgreSQL database)
- **Maven** (optional — Maven Wrapper `mvnw` / `mvnw.cmd` is included)

## Local Setup

1. Clone the repository and copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Update `.env` with your PostgreSQL credentials and a secure `JWT_SECRET` (at least 32 UTF-8 bytes).
3. Run the application:
   ```bash
   # Linux / macOS
   ./mvnw spring-boot:run

   # Windows PowerShell
   .\mvnw.cmd spring-boot:run
   ```

Flyway runs automatically on startup and seeds four departments (`ENG`, `HR`, `FIN`, `OPS`) plus an initial admin user (`admin@elms.com`).

## Environment Variables

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `DB_URL` | Yes | `jdbc:postgresql://localhost:5432/elms_db` | PostgreSQL JDBC URL (use `?sslmode=require` on Neon) |
| `DB_USERNAME` | Yes | `postgres` | Database username |
| `DB_PASSWORD` | Yes | `postgres` | Database password |
| `JWT_SECRET` | **Yes** | *(none — fails fast)* | HMAC signing secret (≥ 32 UTF-8 bytes) |
| `JWT_EXPIRATION_MS` | No | `86400000` | JWT lifetime in milliseconds (24h) |
| `CORS_ALLOWED_ORIGINS` | No | `http://localhost:3000,http://localhost:5173` | Comma-separated trusted origins |
| `SPRING_PROFILES_ACTIVE` | No | *(default)* | Set to `prod` in production |
| `PORT` / `SERVER_PORT` | No | `8080` | HTTP server port (`PORT` takes precedence on Render) |

## Authentication Workflow

1. Call `POST /api/v1/auth/login` with `email` and `password`.
2. Receive `{ "success": true, "data": { "token": "...", "tokenType": "Bearer", ... } }`.
3. Send `Authorization: Bearer <token>` on all protected requests.
4. Deactivated accounts are rejected on both login and subsequent requests with previously issued tokens (`401`).

## API Endpoints

Base path: `/api/v1`. All responses use `ApiResponse<T>` (`success`, `message`, `data`, `timestamp`); errors use `ErrorResponse` (`timestamp`, `status`, `error`, `message`, `path`, `validationErrors`).

### Health & Docs
| Method | Path | Access | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/actuator/health` | Public | Returns `{"status":"UP"}` (no sensitive details) |
| `GET` | `/swagger-ui.html` | Public | Interactive Swagger UI |
| `GET` | `/v3/api-docs` | Public | OpenAPI 3 JSON specification |

### Auth
| Method | Path | Access | Status Codes |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | `200`, `400`, `401` |
| `GET` | `/auth/me` | Authenticated | `200`, `401` |

### Departments
| Method | Path | Access | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/departments` | Authenticated | `200`, `401` |
| `GET` | `/departments/{id}` | Authenticated | `200`, `401`, `404` |

### Employees
| Method | Path | Access | Notes / Status Codes |
| :--- | :--- | :--- | :--- |
| `POST` | `/employees` | `ADMIN` | Creates user, employee & 3 leave balances (`201`, `400`, `403`, `404`, `409`) |
| `GET` | `/employees` | `ADMIN` | Query: `page`, `size`, `sortBy`, `sortDir`, `active`, `departmentId`, `search` (`200`, `400`, `403`) |
| `GET` | `/employees/me` | Authenticated | Current employee profile (`200`, `401`, `404`) |
| `GET` | `/employees/team` | `MANAGER` | Paginated direct reports (`200`, `403`) |
| `GET` | `/employees/{id}` | Admin / Team / Self | Scoped profile read (`200`, `403`, `404`) |
| `PUT` | `/employees/{id}` | `ADMIN` | Update profile, department, role, manager (`200`, `400`, `403`, `404`, `409`) |
| `PATCH` | `/employees/{id}/manager` | `ADMIN` | Assign manager with cycle detection (`200`, `400`, `403`, `404`, `409`) |
| `PATCH` | `/employees/{id}/deactivate` | `ADMIN` | Soft deactivate employee & user (`200`, `403`, `404`, `409`) |

Allowed `sortBy` fields: `id`, `employeeCode`, `firstName`, `lastName`, `designation`, `joinDate`, `active`, `createdAt`, `updatedAt`. Allowed `sortDir`: `asc`, `desc`.

### Leave Balances
| Method | Path | Access | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/leave-balances/me` | Authenticated | Optional `?year=` (`200`, `401`) |
| `GET` | `/leave-balances/employee/{employeeId}` | Admin / Team / Self | Optional `?year=` (`200`, `403`, `404`) |

### Leave Requests & Approvals
| Method | Path | Access | Status Codes |
| :--- | :--- | :--- | :--- |
| `POST` | `/leaves` | Authenticated | `201`, `400`, `401`, `409` |
| `GET` | `/leaves/me` | Authenticated | Optional `?status=`, `page`, `size` (`200`, `401`) |
| `GET` | `/leaves/{id}` | Admin / Team / Owner | `200`, `401`, `403`, `404` |
| `PATCH` | `/leaves/{id}/cancel` | Owner | `PENDING` only (`200`, `403`, `404`, `409`) |
| `GET` | `/leaves/team/pending` | `MANAGER` | Direct reports queue (`200`, `401`, `403`) |
| `PATCH` | `/leaves/{id}/approve` | `MANAGER` | Locked atomic deduction (`200`, `403`, `404`, `409`) |
| `PATCH` | `/leaves/{id}/reject` | `MANAGER` | Mandatory `rejectionReason` (`200`, `400`, `403`, `404`, `409`) |

### Example Request (`POST /api/v1/leaves`)
```json
{
  "leaveType": "CASUAL",
  "startDate": "2026-12-31",
  "endDate": "2026-12-31",
  "reason": "Personal work"
}
```

## Running Automated Tests & Coverage

Tests run against an isolated in-memory **H2** database (PostgreSQL mode) with Flyway enabled:

```bash
# Linux / macOS
./mvnw test

# Windows PowerShell
.\mvnw.cmd test
```

JaCoCo generates coverage reports at `target/site/jacoco/index.html` and `target/site/jacoco/jacoco.xml`.

## Deployment (Render + Neon PostgreSQL)

Both backend and frontend deploy from this GitHub repository on **Render**:

### Backend — Render Web Service (Docker)
1. **Create a Neon PostgreSQL database** and copy its JDBC URL (`jdbc:postgresql://<host>/<db>?sslmode=require`), username, and password.
2. **Create a Render Web Service** connected to `https://github.com/faijan530/Employee-manage.git`:
   - **Root Directory:** `backend`
   - **Runtime:** `Docker`
   - **Dockerfile Path:** `./Dockerfile`
   - **Health Check Path:** `/actuator/health`
3. **Environment Variables:**
   - `SPRING_PROFILES_ACTIVE=prod`
   - `DB_URL=jdbc:postgresql://<neon-host>/<db>?sslmode=require`
   - `DB_USERNAME=<neon-user>`
   - `DB_PASSWORD=<neon-password>`
   - `JWT_SECRET=<random-secret-at-least-32-chars>`
   - `CORS_ALLOWED_ORIGINS=https://<your-frontend>.onrender.com`
4. Verify `https://<your-backend>.onrender.com/actuator/health` returns `{"status":"UP"}` and `/swagger-ui.html` loads.

### Frontend — Render Static Site
1. **Create a Render Static Site** connected to the same repository:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm ci && npm run build`
   - **Publish Directory:** `dist`
2. **Environment Variable:**
   - `VITE_API_BASE_URL=https://<your-backend>.onrender.com/api/v1`
   - `VITE_APP_NAME=ELMS`
3. **SPA Rewrite Rule (Redirects/Rewrites):**
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** `Rewrite`

## Future Improvements

- Annual leave carry-forward / rollover batch job
- Refresh tokens & explicit token revocation store
- Admin CRUD endpoints for departments
- GitHub Actions CI pipeline for automated test & build checks
