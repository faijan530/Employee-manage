# ELMS — Project Walkthrough (Interview Guide)

A concise guide to the **Employee & Leave Management System (ELMS)** using the actual classes, components, and database tables in this repository.

## 1. What Problem ELMS Solves
Teams tracking employee records and leaves in spreadsheets or chat threads hit four common problems:
- **Inaccurate balances** caused by manual math or concurrent approvals deducting the same balance twice.
- **Overlapping leave requests** when date ranges aren't validated automatically.
- **Out-of-scope approvals** where a user approves someone outside their team.
- **Uncontrolled edits** without role checks or audit history.

ELMS solves this with stateless JWT authentication, role-based access control (RBAC), server-side validation, database constraints, and transactional locking.

## 2. Why This Stack
- **Java 21 + Spring Boot 3.5.3:** Strong typing, mature ecosystem, clean layered architecture, and Java `record` DTOs.
- **Spring Security + JWT (`jjwt` 0.12.6) + BCrypt:** Stateless auth that scales cleanly without server-side HTTP sessions.
- **PostgreSQL + Flyway + Spring Data JPA:** Relational integrity (`CHECK` and `UNIQUE` constraints), versioned schema migrations, and locking support.
- **React 19 + Vite + Tailwind CSS v4 + Axios:** Fast SPA builds, clean component composition, centralized HTTP interceptors, and form validation with React Hook Form + Zod.

## 3. Backend Structure (`backend/src/main/java/com/elms/`)
| Package | Responsibility | Key Files |
| :--- | :--- | :--- |
| `config/` | Security chain, CORS, Swagger, env-driven seeding | `SecurityConfig.java`, `OpenApiConfig.java`, `SeedUsersInitializer.java`, `SeedUsersProperties.java` |
| `controller/` | HTTP endpoints, `@Valid`, `@PreAuthorize`, delegation | `AuthController`, `DepartmentController`, `EmployeeController`, `LeaveBalanceController`, `LeaveRequestController` |
| `dto/` | Immutable API contracts (`request/` & `response/` records) | `LoginRequest`, `CreateEmployeeRequest`, `CreateLeaveRequest`, `ApiResponse`, `PageResponse` |
| `entity/` | JPA entities & relationships | `BaseAuditEntity`, `User`, `Department`, `Employee`, `LeaveBalance`, `LeaveRequest` |
| `enums/` | Domain constants & annual leave quota policy | `Role`, `LeaveStatus`, `LeaveType` (`CASUAL(12)`, `SICK(10)`, `EARNED(15)`) |
| `exception/` | Custom exceptions & centralized error mapping | `GlobalExceptionHandler`, `ErrorResponse`, `BusinessRuleException`, `DuplicateResourceException` |
| `mapper/` | Entity-to-DTO conversion | `EmployeeMapper`, `DepartmentMapper`, `LeaveBalanceMapper`, `LeaveRequestMapper` |
| `repository/` | JPA queries, `@EntityGraph`, pagination, locking | `UserRepository`, `EmployeeRepository`, `DepartmentRepository`, `LeaveBalanceRepository`, `LeaveRequestRepository` |
| `security/` | JWT signing/validation, filter, UserDetails | `JwtTokenProvider`, `JwtAuthenticationFilter`, `JwtProperties`, `CustomUserDetails`, `CustomUserDetailsService` |
| `service/` | Business logic, transactions, ownership checks | `AuthService`, `DepartmentService`, `EmployeeService`, `LeaveBalanceService`, `LeaveRequestService` |

## 4. Frontend Structure (`frontend/src/`)
- `api/` — `axiosInstance.js` (base URL, Bearer JWT header, 401 session clear, friendly error messages) + endpoint modules.
- `services/` — Unwraps API envelopes (`response.data?.data`), cleans query params, and composes dashboard calls (`fetchAdminDashboardStats`, `fetchEligibleManagers`, `login`).
- `context/AuthContext.jsx` — Holds current authenticated user state, token restore on reload, `login`, and `logout`.
- `routes/` — `AppRoutes.jsx` (lazy-loaded pages), `ProtectedRoute.jsx`, `PublicRoute.jsx`, `RoleBasedRoute.jsx`.
- `layouts/` — `DashboardLayout.jsx` (sidebar + header + outlet) and `AuthLayout.jsx`.
- `features/` — Domain-specific UI and hooks (`dashboard/`, `departments/`, `employees/`, `leaves/`).
- `pages/` — Role-organized screens (`admin/`, `manager/`, `employee/`, `auth/`, `errors/`).
- `components/` — Reusable UI primitives (`common/`, `forms/`, `layout/`, `tables/`).
- `styles/` — External CSS under `base/`, `components/`, `layouts/`, and `pages/` (no inline styles or CSS-in-JS).
- `validations/` — Zod schemas used with React Hook Form.

## 5. Core Request Lifecycles

### A. Login
`LoginPage.jsx` → `authService.login()` → `authApi.loginRequest()` → `POST /api/v1/auth/login` → `AuthController` → `AuthService` (`AuthenticationManager` + BCrypt check) → `JwtTokenProvider.generateToken()` → returns `AuthResponse` (token + user metadata). Frontend saves the JWT in memory/storage via `tokenManager`, immediately calls `GET /api/v1/auth/me` to load the full employee profile, and stores it in `AuthContext`.

### B. Employee Creation (`ADMIN`)
`AddEmployeePage.jsx` + `EmployeeForm.jsx` (Zod validated) → `employeeService.createEmployee()` → `employeeApi.createEmployeeRequest()` → `POST /api/v1/employees` → `EmployeeController` (`@PreAuthorize("hasRole('ADMIN')")`) → `EmployeeService.createEmployee()` (`@Transactional`) checks unique email/code, validates department & manager, saves `User` (BCrypt hash), saves `Employee`, and auto-provisions 3 `LeaveBalance` rows (`CASUAL`, `SICK`, `EARNED`) for the current year → returns `201 Created`.

### C. Leave Application
`ApplyLeavePage.jsx` → `leaveRequestService.createLeave()` → `leaveRequestApi.submitLeaveRequest()` → `POST /api/v1/leaves` → `LeaveRequestController` → `LeaveRequestService` validates single calendar year, `endDate >= startDate`, no overlapping `PENDING`/`APPROVED` leave, and sufficient balance → saves row in `leave_requests` with status `PENDING`.

### D. Leave Approval (`MANAGER`)
`PendingApprovalsPage.jsx` / `ManagerDashboard.jsx` → `leaveRequestService.approveLeave()` → `PATCH /api/v1/leaves/{id}/approve` → `LeaveRequestController` (`@PreAuthorize("hasRole('MANAGER')")`) → `LeaveRequestService` (`@Transactional`) acquires **pessimistic write locks** on both the `leave_requests` row and the `leave_balances` row, confirms the requester is a direct report and status is `PENDING`, deducts `totalDays` from `used_days`, sets status `APPROVED` with `reviewed_by_id` and `reviewed_at` → frontend refreshes authoritative backend data.

### E. Leave Cancellation (Owner)
`LeaveHistoryPage.jsx` → `leaveRequestService.cancelLeave()` → `PATCH /api/v1/leaves/{id}/cancel` → `LeaveRequestService` confirms ownership and `PENDING` status → updates status to `CANCELLED` (no balance deduction needed because balance is deducted only on approval).

## 6. Database Relationships
- `users (1) ─── (1) employees` (`employees.user_id` unique FK)
- `departments (1) ─── (*) employees`
- `employees (0..1) ─── (*) employees` (self-referencing `manager_id`, `CHECK (manager_id <> id)`)
- `employees (1) ─── (*) leave_balances` (unique on `(employee_id, leave_type, leave_year)`, `CHECK (used_days <= total_days)`)
- `employees (1) ─── (*) leave_requests` (`employee_id` and nullable `reviewed_by_id`, `CHECK (end_date >= start_date)`, `CHECK (total_days > 0)`)

## 7. Key Engineering Concepts Used
- **JWT Authentication:** `JwtAuthenticationFilter` parses `Authorization: Bearer <token>`, validates signature/expiration via `JwtTokenProvider`, reloads `CustomUserDetails` from DB to verify `active = true`, and sets `SecurityContextHolder`. Deactivating a user invalidates their existing JWT immediately.
- **Role-Based Authorization:** Enforced server-side via `@PreAuthorize` and service-layer ownership checks (managers can only approve direct reports; employees can only cancel their own requests). Frontend `RoleBasedRoute` is for UX navigation only.
- **Transaction Management:** `@Transactional` wraps multi-table writes (employee creation + leave balances; leave approval + balance deduction) so partial failures roll back cleanly.
- **Pessimistic Locking:** Used during leave approval to lock the `leave_requests` and `leave_balances` rows so two concurrent approval requests cannot double-deduct or create a negative balance.
- **Optimistic Locking:** `@Version` column on `LeaveBalance` acts as a second safety guard against lost updates.
- **N+1 Query Prevention:** `@EntityGraph(attributePaths = {"user", "department", "manager"})` on `EmployeeRepository` fetches related associations in one join query instead of triggering one extra query per row.
- **Error Handling:** `GlobalExceptionHandler` (`@RestControllerAdvice`) returns a consistent `ErrorResponse` JSON structure without leaking stack traces or SQL internals.

## 8. Testing & Deployment
- **Backend Tests:** JUnit 5 + Mockito + MockMvc against in-memory H2 in PostgreSQL mode with Flyway enabled, plus `LeaveApprovalConcurrencyTest` verifying locking under parallel approvals and JaCoCo coverage reports.
- **Frontend Verification:** `npm run lint` (ESLint) and `npm run build` (Vite production bundle).
- **Deployment:** Render Web Service (multi-stage Docker build from `backend/Dockerfile`) + Render Static Site (`frontend/dist`) + Neon PostgreSQL (`?sslmode=require`). All secrets are injected via environment variables (`JWT_SECRET`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `CORS_ALLOWED_ORIGINS`, `VITE_API_BASE_URL`).
