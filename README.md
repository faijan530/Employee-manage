# Employee & Leave Management System (ELMS)

A full-stack **Employee & Leave Management System** built with **Java 21**, **Spring Boot 3.5.3**, **Spring Security (JWT)**, **PostgreSQL**, and **React 19 (Vite + Tailwind CSS v4)**.

It replaces spreadsheet and chat-based leave tracking with role-based access control (`ADMIN`, `MANAGER`, `EMPLOYEE`), automatic annual leave balance provisioning, overlap validation, and concurrency-safe leave approval workflows.

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 21, Spring Boot 3.5.3, Spring Security, JWT (`jjwt` 0.12.6), BCrypt, Spring Data JPA, Hibernate, PostgreSQL, Flyway, Actuator, Springdoc OpenAPI / Swagger UI |
| **Frontend** | React 19, JavaScript/JSX, Vite 6, Tailwind CSS v4, Axios, React Router 7, Context API, React Hook Form, Zod, Lucide React, `react-hot-toast`, external CSS stylesheets |
| **Testing** | JUnit 5, Mockito, MockMvc, H2 (PostgreSQL mode), JaCoCo |
| **Deployment** | Render Web Service (Docker) for backend, Render Static Site for frontend, Neon PostgreSQL |

## Key Features

- **Stateless JWT Authentication & RBAC:** BCrypt(10) password hashing, fail-fast `JWT_SECRET` validation, active-user verification on every request, and role-based endpoints (`ADMIN`, `MANAGER`, `EMPLOYEE`).
- **Employee Management (Admin):** Onboard employees (auto-provisions `CASUAL: 12`, `SICK: 10`, `EARNED: 15` balances), update profiles, assign managers with circular-hierarchy prevention, soft deactivate accounts (invalidating existing JWTs immediately), and paginate/filter/search the directory.
- **Leave Management (Employee & Manager):** View annual leave balances, submit single-year requests with date/overlap/balance checks, inspect history, and cancel `PENDING` requests.
- **Concurrency-Safe Approval Workflow (Manager):** Team-scoped pending queue, **pessimistic write locking** on leave request and balance rows during approval to prevent double deduction or negative balances, and mandatory rejection reason.
- **Database-Driven Dashboards:** Admin, Manager, and Employee dashboards pull authoritative totals (`totalElements`) directly from PostgreSQL APIs.

## Repository Structure

```text
employee-management/
├── backend/              # Spring Boot REST API (layered monolith)
│   ├── src/main/java/com/elms/
│   │   ├── config/       # Security, CORS, OpenAPI, env-driven seeding
│   │   ├── controller/   # Auth, Department, Employee, LeaveBalance, LeaveRequest
│   │   ├── dto/          # Request & response Java records
│   │   ├── entity/       # JPA entities extending BaseAuditEntity
│   │   ├── enums/        # Role, LeaveType (policy quotas), LeaveStatus
│   │   ├── exception/    # Custom exceptions & GlobalExceptionHandler
│   │   ├── mapper/       # Entity-to-DTO mappers
│   │   ├── repository/   # Spring Data JPA repositories (@EntityGraph, locking)
│   │   ├── security/     # JWT provider, filter, handlers, UserDetails
│   │   └── service/      # Business logic & @Transactional workflows
│   └── src/main/resources/db/migration/  # Flyway V1 schema & V2 seed
├── frontend/             # React + Vite SPA
│   └── src/
│       ├── api/          # Centralized Axios instance & endpoint modules
│       ├── components/   # Reusable common, form, layout, and table components
│       ├── config/       # Env config & role-based navigation config
│       ├── constants/    # Roles, routes, leave & employee constants
│       ├── context/      # AuthContext for session state
│       ├── features/     # Domain components & hooks (dashboard, departments, employees, leaves)
│       ├── hooks/        # Shared hooks (useAuth, useDebounce, useSidebar)
│       ├── layouts/      # AuthLayout & DashboardLayout
│       ├── pages/        # Role-grouped pages (admin, auth, employee, errors, manager)
│       ├── routes/       # AppRoutes, ProtectedRoute, PublicRoute, RoleBasedRoute
│       ├── services/     # Auth, dashboard & API normalization services
│       ├── styles/       # External CSS (base, components, layouts, pages)
│       ├── utils/        # Date, error, toast & token utilities
│       └── validations/  # Zod schemas for React Hook Form
├── docs/
│   └── PROJECT_WALKTHROUGH.md  # Concise interview guide
├── .gitignore
└── README.md
```

## Role-Based Permissions

| Capability | `ADMIN` | `MANAGER` | `EMPLOYEE` |
| :--- | :---: | :---: | :---: |
| Login & view own profile | Yes | Yes | Yes |
| View departments | Yes | Yes | Yes |
| Manage employees (create, list, update, assign manager, deactivate) | Yes | — | — |
| View direct reports (`/employees/team`) | — | Yes | — |
| Approve / reject direct report leave requests | — | Yes | — |
| Apply for leave, view own balance & history, cancel own pending leave | Yes | Yes | Yes |

## Local Setup

### Prerequisites
- **JDK 21+**
- **Node.js 18+ & npm**
- **PostgreSQL 15+** (or a Neon PostgreSQL database)

### 1. Backend
```bash
cd backend
cp .env.example .env   # Fill DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET, and optional SEED_* credentials
./mvnw spring-boot:run # Windows PowerShell: .\mvnw.cmd spring-boot:run
```
- Health check: `http://localhost:8080/actuator/health`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

### 2. Frontend
```bash
cd frontend
cp .env.example .env   # Set VITE_API_BASE_URL=http://localhost:8080/api/v1
npm install
npm run dev
```

## Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Description |
| :--- | :---: | :--- |
| `DB_URL` | Yes | PostgreSQL JDBC URL (include `?sslmode=require` on Neon) |
| `DB_USERNAME` | Yes | Database username |
| `DB_PASSWORD` | Yes | Database password |
| `JWT_SECRET` | Yes | HMAC-SHA256 signing secret (at least 32 UTF-8 bytes) |
| `JWT_EXPIRATION_MS` | No | Token lifetime in ms (default `86400000`) |
| `CORS_ALLOWED_ORIGINS` | No | Comma-separated allowed frontend origins |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | No | Optional env-driven admin credential sync on startup |
| `SEED_MANAGER_EMAIL` / `SEED_MANAGER_PASSWORD` | No | Optional env-driven manager account seed/sync |
| `SEED_EMPLOYEE_EMAIL` / `SEED_EMPLOYEE_PASSWORD` | No | Optional env-driven employee account seed/sync |

### Frontend (`frontend/.env`)
| Variable | Required | Description |
| :--- | :---: | :--- |
| `VITE_API_BASE_URL` | Yes (prod) | Backend API base URL (e.g. `https://<service>.onrender.com/api/v1`) |
| `VITE_APP_NAME` | No | Display name (default `ELMS`) |

## Testing & Build

```bash
# Backend unit & integration tests (in-memory H2 in PostgreSQL mode + Flyway + JaCoCo)
cd backend
./mvnw clean verify       # Windows: .\mvnw.cmd clean verify

# Frontend lint & production build
cd frontend
npm run lint
npm run build
```

## Deployment (Render + Neon PostgreSQL)

1. Create a **Neon PostgreSQL** database and note the JDBC connection URL (`?sslmode=require`), username, and password.
2. Deploy `backend/` as a **Render Web Service** (Docker runtime using `backend/Dockerfile`), health check path `/actuator/health`, and set `SPRING_PROFILES_ACTIVE=prod`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, and `CORS_ALLOWED_ORIGINS`.
3. Deploy `frontend/` as a **Render Static Site** with build command `npm run build`, publish directory `dist`, rewrite `/*` to `/index.html`, and environment variable `VITE_API_BASE_URL`.

## Documentation

- [Project Walkthrough (Interview Guide)](docs/PROJECT_WALKTHROUGH.md)
- [Backend Detailed README](backend/README.md)
- [Product Requirements Document](backend/docs/PRD.md)
