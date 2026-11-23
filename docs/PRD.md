# Product Requirements Document (PRD): Employee & Leave Management System (ELMS)

---

## 1. Document Information and Version History

| Attribute | Details |
| :--- | :--- |
| **Product Name** | Employee & Leave Management System (ELMS) |
| **Document Title** | ELMS Backend Product Requirements Document |
| **Document Status** | Approved for Implementation |
| **Current Version** | 1.0.0 |
| **Target Platform** | Java 21 / Spring Boot 3.x REST API & PostgreSQL |
| **Author** | Senior Product Manager & Architecture Team |
| **Last Updated** | 2026-11-23 |

### Version History

| Version | Date | Author | Summary of Changes |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-11-23 | Product Management | Initial baseline PRD covering Auth, Employee Management, Leave Management, and Leave Approval modules. |

---

## 2. Executive Summary

The **Employee & Leave Management System (ELMS)** is a backend-focused enterprise web application designed to digitize core employee directory operations and leave request workflows for a single organization. The system enforces clear separation of duties across three roles—**Admin**, **Manager**, and **Employee**—using stateless JWT authentication, server-side role-based access control (RBAC), transactional PostgreSQL persistence, and RESTful JSON APIs.

ELMS replaces ad-hoc spreadsheets and manual leave tracking with deterministic balance validation, overlap detection, manager-scoped approval queues, and auditable state transitions (`PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`). The project is scoped intentionally to four cohesive backend modules to demonstrate clean layered Spring Boot architecture (`Controller → Service → Repository → Database`), Flyway schema migrations, Jakarta Bean Validation, global exception handling, OpenAPI documentation, and automated unit and integration testing.

---

## 3. Problem Statement

Small and mid-sized teams frequently manage employee records and leave requests through scattered emails, chat messages, and manual spreadsheets. This ad-hoc approach causes four recurring operational failures:

1. **Inaccurate Leave Balances:** Leave days are deducted inconsistently or calculated incorrectly, occasionally allowing negative balances or double-counted requests.
2. **Overlapping & Conflicting Requests:** Without automated date overlap checks, employees can accidentally submit multiple active leave requests covering the same dates.
3. **Lack of Team-Scoped Approvals:** Managers lack a dedicated view of pending requests limited to their direct reports, creating risk of unauthorized or out-of-scope approvals.
4. **Uncontrolled Record Changes:** Without role-restricted administrative controls, employee onboarding, manager assignment, and account deactivation lack an auditable single source of truth.

---

## 4. Product Vision and Objectives

### Product Vision
Provide a reliable, predictable, and well-documented RESTful backend service that manages the complete lifecycle of employee accounts, annual leave entitlements, and manager-approved leave requests with strict data integrity.

### Measurable Objectives

| Objective ID | Objective Description | Success Metric |
| :--- | :--- | :--- |
| **OBJ-001** | Enforce stateless, role-scoped API access for all endpoints. | 100% of protected endpoints reject unauthenticated requests with HTTP `401` and unauthorized roles with HTTP `403`. |
| **OBJ-002** | Eliminate negative leave balances and duplicate overlapping leave requests. | 0% occurrence of negative `remainingDays` or overlapping `PENDING`/`APPROVED` requests under concurrent approval tests. |
| **OBJ-003** | Deliver a clean, maintainable layered Spring Boot backend. | 100% separation between controllers, services, repositories, and DTOs (0 JPA entities returned directly by controllers). |
| **OBJ-004** | Provide complete API discoverability and automated verification. | 100% of endpoints documented via OpenAPI/Swagger UI and verified by automated unit and MockMvc integration tests. |

---

## 5. Project Scope

The MVP scope is strictly limited to the following four functional modules:

1. **Module 1 – Authentication & Authorization:** Email/password login, BCrypt password hashing, stateless JWT token generation and validation, role-based endpoint and resource authorization, and client-side logout semantics backed by token expiration.
2. **Module 2 – Employee Management:** Admin-controlled employee creation (with automatic initial leave balance provisioning), employee profile retrieval, employee detail updates, paginated employee directory listing, manager assignment, and soft account deactivation.
3. **Module 3 – Leave Management:** Leave balance viewing by year and leave type (`CASUAL`, `SICK`, `EARNED`), leave request submission with date/overlap/balance validation, personal leave history retrieval, and cancellation of `PENDING` requests.
4. **Module 4 – Leave Approval:** Manager-scoped pending request queue, approval of team leave requests with atomic balance deduction, and rejection of team leave requests with a mandatory rejection reason.

---

## 6. Out-of-Scope Features

The following capabilities are explicitly excluded from ELMS and must not be implemented:

- Payroll processing and salary calculations.
- Daily attendance, shift scheduling, or time-tracking.
- Expense claims and reimbursement workflows.
- Multi-company or multi-tenant isolation.
- Email, push, or SMS notification delivery.
- File or document attachment uploads (e.g., medical certificates).
- Biometric hardware integrations.
- Advanced HR analytics dashboards or custom report builders.
- Microservices decomposition or distributed event brokers.
- Payment gateway integrations.
- Native or cross-platform mobile applications.
- Multi-stage or hierarchical approval chains beyond a single assigned manager.

---

## 7. User Personas

| Persona | Role | Background & Goals | Key Frustrations Solved |
| :--- | :--- | :--- | :--- |
| **Aarav Mehta** | **Admin** (HR Operations) | Creates new employee records, assigns reporting managers, updates designations/departments, and deactivates offboarded staff. | Eliminates manual spreadsheet updates and ensures new hires immediately receive accurate leave entitlements. |
| **Priya Nair** | **Manager** (Engineering Lead) | Leads a team of 8 engineers; reviews pending leave requests from direct reports and approves or rejects them with clear reasons. | Sees only her own team's pending requests without accidentally acting on another department's requests. |
| **Rohan Verma** | **Employee** (Software Engineer) | Checks remaining Casual, Sick, and Earned leave balances, submits leave requests, tracks statuses, and cancels pending plans if schedules change. | Gets immediate validation feedback on dates, overlaps, and remaining balance before waiting on manager review. |

---

## 8. User Roles and Permissions Matrix

The system defines exactly three roles: `ADMIN`, `MANAGER`, and `EMPLOYEE`.

| Capability | ADMIN | MANAGER | EMPLOYEE |
| :--- | :---: | :---: | :---: |
| Log in & retrieve own user summary (`/auth/me`) | Yes | Yes | Yes |
| View departments list & department details | Yes | Yes | Yes |
| Create employee record | Yes | No | No |
| Update any employee record | Yes | No | No |
| Assign or change an employee's manager | Yes | No | No |
| Deactivate an employee account | Yes | No | No |
| List all employees (paginated) | Yes | No | No |
| View any employee's details & leave balance | Yes | Direct reports & self only | Self only |
| View assigned team members (paginated) | No | Yes | No |
| View own profile & own leave balance | Yes | Yes | Yes |
| Submit leave request & view own leave history | Yes | Yes | Yes |
| Cancel own `PENDING` leave request | Yes | Yes | Yes |
| View team `PENDING` leave requests | No | Yes (assigned team only) | No |
| Approve or reject team `PENDING` leave requests | No | Yes (assigned team only) | No |

---

## 9. Functional Requirements

### Module 1: Authentication and Authorization

| ID | Requirement | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-001** | Users shall authenticate using email and password via `POST /api/v1/auth/login`. | Must Have | Valid active credentials return HTTP `200` with a signed JWT, token type `Bearer`, expiration timestamp, user ID, email, role, and employee ID. Invalid credentials return HTTP `401`. |
| **FR-002** | Passwords shall be hashed using BCrypt before persistence and never stored or returned in plaintext. | Must Have | Database `password_hash` column contains a BCrypt hash (`$2a$`/`$2b$`); no API response includes password hashes. |
| **FR-003** | Deactivated user accounts (`active = false`) shall be denied authentication and API access. | Must Have | Login attempts by deactivated users return HTTP `401`; existing tokens for deactivated users fail authentication check with HTTP `401`. |
| **FR-004** | Authenticated users shall retrieve their current identity and profile summary via `GET /api/v1/auth/me`. | Must Have | Returns HTTP `200` with authenticated user details; unauthenticated requests return HTTP `401`. |
| **FR-005** | Logout shall be supported client-side by discarding the JWT while enforcing server-side token expiration (`jwt.expiration-ms`). | Must Have | Expired JWTs are rejected with HTTP `401` on all protected endpoints. |

### Module 2: Employee Management

| ID | Requirement | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-006** | Admin shall create a new employee with associated user credentials, role, department, optional manager, and initial leave balances. | Must Have | Returns HTTP `201` with created employee DTO; initializes `CASUAL`, `SICK`, and `EARNED` leave balances for the current year; duplicate email or employee code returns HTTP `409`. |
| **FR-007** | Admin shall list employees with pagination, sorting, and optional filtering (`active`, `departmentId`). | Must Have | Returns HTTP `200` with paginated payload (`content`, `page`, `size`, `totalElements`, `totalPages`, `last`). Non-admins receive HTTP `403`. |
| **FR-008** | Authorized users shall retrieve employee details by ID (`ADMIN`: any; `MANAGER`: self or direct reports; `EMPLOYEE`: self only). | Must Have | Authorized access returns HTTP `200`; out-of-scope access returns HTTP `403`; unknown ID returns HTTP `404`. |
| **FR-009** | Admin shall update employee details (name, phone, designation, department, role, manager). | Must Have | Returns HTTP `200` with updated employee DTO; rejects self-management assignment with HTTP `400`/`409`. |
| **FR-010** | Admin shall assign or update an employee's manager via a dedicated endpoint. | Must Have | Validates target manager exists and is active with role `MANAGER` or `ADMIN`, and prevents self-assignment (`employeeId != managerId`). |
| **FR-011** | Admin shall deactivate an employee account. | Must Have | Sets `active = false` on both `Employee` and `User` in one transaction and returns HTTP `200`. |
| **FR-012** | Managers shall view a paginated list of active and inactive employees directly assigned to them. | Must Have | Returns only employees where `manager.id == currentManagerEmployeeId`. |
| **FR-013** | Authenticated users shall retrieve available departments (`GET /api/v1/departments` and `GET /api/v1/departments/{id}`). | Must Have | Returns HTTP `200` with department records; unknown ID returns HTTP `404`. |

### Module 3: Leave Management

| ID | Requirement | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-014** | Authenticated users with an employee profile shall view their leave balances for a given year (defaulting to current calendar year). | Must Have | Returns balances for `CASUAL`, `SICK`, and `EARNED` showing `totalDays`, `usedDays`, and `remainingDays`. |
| **FR-015** | Authenticated users shall submit a leave request specifying `leaveType`, `startDate`, `endDate`, and `reason`. | Must Have | Validates dates, year boundary, overlap, and balance; saves request with status `PENDING` and returns HTTP `201`. Leave balance is not deducted upon submission. |
| **FR-016** | Authenticated users shall view their personal leave request history (paginated, optional `status` filter). | Must Have | Returns requests belonging only to the authenticated employee ordered by newest first. |
| **FR-017** | Employees shall cancel their own `PENDING` leave requests. | Must Have | Transitions status from `PENDING` to `CANCELLED` and returns HTTP `200`. Non-owner receives HTTP `403`; non-pending status returns HTTP `409`. |

### Module 4: Leave Approval

| ID | Requirement | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-018** | Managers shall view a paginated queue of `PENDING` leave requests submitted by their direct reports. | Must Have | Returns only `PENDING` requests where `leaveRequest.employee.manager.id == currentManagerEmployeeId`. |
| **FR-019** | Managers shall approve a `PENDING` leave request from an assigned team member. | Must Have | Verifies manager ownership, `PENDING` status, and sufficient remaining balance under transactional lock; deducts `usedDays`, sets `status = APPROVED`, `reviewedBy`, and `reviewedAt`. |
| **FR-020** | Managers shall reject a `PENDING` leave request from an assigned team member with a mandatory `rejectionReason`. | Must Have | Blank or missing `rejectionReason` returns HTTP `400`; valid rejection sets `status = REJECTED`, `rejectionReason`, `reviewedBy`, and `reviewedAt` without modifying leave balance. |

---

## 10. Non-Functional Requirements

| ID | Category | Requirement | Measurable Target |
| :--- | :--- | :--- | :--- |
| **NFR-001** | Security | Passwords must be hashed using BCrypt (cost factor >= 10) and JWTs signed with HMAC-SHA256 (`>= 256-bit` secret). | 100% of stored passwords use BCrypt; tokens signed with `HS256` and verified on every request. |
| **NFR-002** | Authorization | Role and resource-ownership checks must be enforced server-side via Spring Security and service-layer guards. | 100% of restricted operations enforce `@PreAuthorize` and/or ownership checks; unauthorized calls return `403`. |
| **NFR-003** | Validation | All request DTOs must be validated using Jakarta Bean Validation annotations (`@NotNull`, `@NotBlank`, `@Email`, `@Size`). | Malformed inputs return HTTP `400` with field-level `validationErrors` map. |
| **NFR-004** | Error Handling | All exceptions must be handled centrally via `@RestControllerAdvice` returning a uniform JSON `ErrorResponse`. | 0 raw stack traces exposed in API responses. |
| **NFR-005** | Consistency | Multi-entity writes and approval balance deductions must execute atomically inside database transactions (`@Transactional`). | Balance update and status transition succeed or roll back together 100% of the time. |
| **NFR-006** | Scalability | Employee and leave request listing endpoints must enforce server-side pagination (`default size = 20`, `max size = 100`). | Unbounded list queries are prevented on employee and leave history endpoints. |
| **NFR-007** | Maintainability | Follow strict MVC layered architecture (`Controller → Service → Repository → Database`) with DTO-to-Entity mappers. | 0 repository injections in controllers; 0 JPA entities exposed in HTTP responses. |
| **NFR-008** | Quality & Testing | Critical service logic and end-to-end API workflows must be verified by automated JUnit 5, Mockito, and MockMvc tests. | All unit and integration test suites pass cleanly via `./mvnw test`. |
| **NFR-009** | Observability & Docs | Interactive API specification must be exposed via Springdoc OpenAPI / Swagger UI (`/swagger-ui.html`, `/v3/api-docs`). | 100% of endpoints and schemas discoverable through OpenAPI spec. |

---

## 11. Detailed Business Rules

| ID | Rule | Detailed Specification |
| :--- | :--- | :--- |
| **BR-001** | Admin-Only Account Lifecycle | Only users with role `ADMIN` may create employees, update employee metadata, assign managers, or deactivate employee accounts. |
| **BR-002** | Employee Data Isolation | Users with role `EMPLOYEE` may only read their own employee profile, leave balances, and leave requests. Accessing another employee's resource returns HTTP `403`. |
| **BR-003** | Manager Team Scoping | A `MANAGER` may view employee details, leave balances, and pending leave requests ONLY for employees whose `manager_id` matches the manager's `employee.id` (plus their own profile/balance). Managers cannot approve or reject their own leave requests. |
| **BR-004** | Leave Date Validity | `startDate` must be on or after the current server date (`startDate >= LocalDate.now()`). `endDate` must be on or after `startDate` (`endDate >= startDate`). |
| **BR-005** | Single-Year Boundary & Duration | Leave duration is calculated in inclusive calendar days: `(endDate - startDate) + 1`. To maintain unambiguous annual leave accounting, `startDate.getYear()` must equal `endDate.getYear()`. |
| **BR-006** | No Overlapping Active Leaves | An employee cannot submit a leave request whose `[startDate, endDate]` overlaps any existing leave request belonging to that employee in status `PENDING` or `APPROVED` (`existing.startDate <= newEndDate && existing.endDate >= newStartDate`). |
| **BR-007** | Non-Negative Leave Balance | `LeaveBalance.usedDays` must never exceed `LeaveBalance.totalDays`, guaranteeing `remainingDays >= 0` at all times via both service-layer validation and database `CHECK` constraints. |
| **BR-008** | Balance Initialization | On employee creation, the system provisions three `LeaveBalance` records for the current calendar year with fixed default annual entitlements: `CASUAL = 12`, `SICK = 10`, `EARNED = 15` (`usedDays = 0`). |
| **BR-009** | Deduction Only Upon Approval | Submitting a `PENDING` request validates that `remainingDays >= requestedDays` but does **not** deduct from `LeaveBalance`. Balance (`usedDays += requestedDays`) is deducted strictly when a manager approves the request, using a pessimistic write lock (`PESSIMISTIC_WRITE`) on the `LeaveBalance` row. |
| **BR-010** | Cancellation & Rejection Handling | Only `PENDING` leave requests may be cancelled by the owning employee (`PENDING -> CANCELLED`). `APPROVED`, `REJECTED`, and `CANCELLED` requests cannot be cancelled (returns HTTP `409`). Neither `REJECTED` nor `CANCELLED` requests deduct leave balance. |
| **BR-011** | Single Final Decision | A manager cannot approve or reject a leave request whose status is already `APPROVED`, `REJECTED`, or `CANCELLED` (returns HTTP `409`). |
| **BR-012** | Mandatory Rejection Reason | Rejecting a leave request requires a non-blank `rejectionReason` (1 to 500 characters). |
| **BR-013** | Manager Assignment Integrity | When assigning a manager to an employee, the manager cannot be the employee themselves (`managerId != employeeId`), must be active, and must hold role `MANAGER` or `ADMIN`. |

---

## 12. User Stories with Acceptance Criteria

### US-001: Employee Authentication (Module 1)
- **As an** employee, manager, or admin, **I want to** log in with my email and password **so that** I receive a JWT token to access authorized endpoints.
- **Acceptance Criteria:**
  - Given valid active credentials, `POST /api/v1/auth/login` returns HTTP `200` with a valid JWT.
  - Given an incorrect password or unknown email, the API returns HTTP `401`.
  - Given a deactivated account, the API returns HTTP `401`.

### US-002: Create Employee & Initialize Leave Balances (Module 2)
- **As an** Admin, **I want to** onboard a new employee with a department and optional manager **so that** they can log in and apply for leave immediately.
- **Acceptance Criteria:**
  - Given valid payload as `ADMIN`, `POST /api/v1/employees` creates `User`, `Employee`, and three `LeaveBalance` rows (`CASUAL: 12`, `SICK: 10`, `EARNED: 15`) and returns HTTP `201`.
  - Given duplicate email or employee code, returns HTTP `409`.
  - Given non-admin token, returns HTTP `403`.

### US-003: Paginated Employee Directory & Deactivation (Module 2)
- **As an** Admin, **I want to** browse employees in pages, update their roles/departments/managers, and deactivate offboarded accounts **so that** organizational records remain accurate.
- **Acceptance Criteria:**
  - `GET /api/v1/employees?page=0&size=20` returns paginated `EmployeeResponse` items.
  - `PATCH /api/v1/employees/{id}/deactivate` sets `active = false` on both `Employee` and `User`.

### US-004: Apply for Leave & Cancel Pending Request (Module 3)
- **As an** Employee, **I want to** check my leave balance, submit a leave request, and cancel a pending request if my plans change **so that** my time off is properly tracked.
- **Acceptance Criteria:**
  - `GET /api/v1/leave-balances/me` returns all 3 leave types with accurate remaining days.
  - `POST /api/v1/leaves` rejects past dates, reversed date ranges, overlaps, or insufficient balance with HTTP `400` or `409`.
  - `PATCH /api/v1/leaves/{id}/cancel` transitions `PENDING` to `CANCELLED`; attempting to cancel an `APPROVED` request returns HTTP `409`.

### US-005: Manager Leave Review & Approval (Module 4)
- **As a** Manager, **I want to** view pending leave requests from my assigned team and approve or reject them **so that** team leave is governed fairly.
- **Acceptance Criteria:**
  - `GET /api/v1/leaves/team/pending` lists only `PENDING` requests from direct reports.
  - `PATCH /api/v1/leaves/{id}/approve` updates status to `APPROVED` and increments `LeaveBalance.usedDays` atomically.
  - `PATCH /api/v1/leaves/{id}/reject` without `rejectionReason` fails with HTTP `400`; with a valid reason, sets `REJECTED` without deducting balance.
  - Attempting to act on a non-team employee's request returns HTTP `403`.

---

## 13. User Journey Workflows

### Journey 1: Employee Onboarding (Admin)
1. Admin authenticates via `POST /api/v1/auth/login` and obtains a `Bearer` JWT.
2. Admin fetches valid departments via `GET /api/v1/departments`.
3. Admin submits `POST /api/v1/employees` with employee details, role, department ID, and optional manager ID.
4. Backend creates `User` (BCrypt password), `Employee`, and initializes `CASUAL` (12), `SICK` (10), and `EARNED` (15) balances for the current year.

### Journey 2: Leave Application & Cancellation (Employee)
1. Employee logs in via `POST /api/v1/auth/login`.
2. Employee checks available balances via `GET /api/v1/leave-balances/me`.
3. Employee submits `POST /api/v1/leaves` (`leaveType`, `startDate`, `endDate`, `reason`).
4. Service validates dates, single-year scope, active overlaps, and sufficient remaining balance, then persists `PENDING` request.
5. If needed before manager review, employee calls `PATCH /api/v1/leaves/{id}/cancel` to set status to `CANCELLED`.

### Journey 3: Team Leave Approval / Rejection (Manager)
1. Manager logs in via `POST /api/v1/auth/login`.
2. Manager views pending team requests via `GET /api/v1/leaves/team/pending`.
3. To approve, manager calls `PATCH /api/v1/leaves/{id}/approve`: service verifies manager ownership, `PENDING` status, locks `LeaveBalance`, confirms remaining balance >= requested days, increments `usedDays`, and marks request `APPROVED`.
4. To reject, manager calls `PATCH /api/v1/leaves/{id}/reject` with `rejectionReason`: service verifies manager ownership and `PENDING` status, records `rejectionReason`, and marks request `REJECTED`.

---

## 14. Database Entity Overview

The PostgreSQL schema consists of exactly five core tables managed via Flyway migrations:

| Entity / Table | Primary Key | Key Columns & Constraints | Relationships | Key Indexes |
| :--- | :--- | :--- | :--- | :--- |
| **User** (`users`) | `id` (`BIGSERIAL`) | `email` (`UNIQUE`, `NOT NULL`), `password_hash` (`NOT NULL`), `role` (`NOT NULL`), `active` (`NOT NULL`), `created_at`, `updated_at` | One-to-One with `Employee` | `uk_users_email`, `idx_users_role` |
| **Department** (`departments`) | `id` (`BIGSERIAL`) | `name` (`UNIQUE`, `NOT NULL`), `code` (`UNIQUE`, `NOT NULL`), `description`, `created_at`, `updated_at` | One-to-Many with `Employee` | `uk_departments_name`, `uk_departments_code` |
| **Employee** (`employees`) | `id` (`BIGSERIAL`) | `employee_code` (`UNIQUE`, `NOT NULL`), `first_name` (`NOT NULL`), `last_name` (`NOT NULL`), `designation` (`NOT NULL`), `join_date` (`NOT NULL`), `active` (`NOT NULL`), `user_id` (`UNIQUE`, `NOT NULL`), `department_id` (`NOT NULL`), `manager_id` (`NULLABLE`), `created_at`, `updated_at` | One-to-One `User`; Many-to-One `Department`; Self-referencing Many-to-One `manager` (`Employee`); One-to-Many `LeaveBalance` & `LeaveRequest` | `uk_employees_code`, `uk_employees_user_id`, `idx_employees_department_id`, `idx_employees_manager_id`, `idx_employees_active` |
| **LeaveBalance** (`leave_balances`) | `id` (`BIGSERIAL`) | `employee_id` (`NOT NULL`), `leave_type` (`NOT NULL`), `leave_year` (`NOT NULL`), `total_days` (`NOT NULL`, `>= 0`), `used_days` (`NOT NULL`, `>= 0`, `<= total_days`), `version` (`NOT NULL`), `created_at`, `updated_at` | Many-to-One `Employee` | `uk_leave_balance_emp_type_year` (`employee_id, leave_type, leave_year`), `idx_leave_balances_emp_year` |
| **LeaveRequest** (`leave_requests`) | `id` (`BIGSERIAL`) | `employee_id` (`NOT NULL`), `leave_type` (`NOT NULL`), `start_date` (`NOT NULL`), `end_date` (`NOT NULL`, `>= start_date`), `total_days` (`NOT NULL`, `> 0`), `reason` (`NOT NULL`), `status` (`NOT NULL`), `reviewed_by_id` (`NULLABLE`), `reviewed_at` (`NULLABLE`), `rejection_reason` (`NULLABLE`), `created_at`, `updated_at` | Many-to-One `employee` (`Employee`); Many-to-One `reviewedBy` (`Employee`) | `idx_leave_requests_emp_status`, `idx_leave_requests_dates` |

---

## 15. API Requirements

All responses (except validation/error payloads) follow a standard wrapper:
`ApiResponse<T>`: `{ success: boolean, message: string, data: T, timestamp: Instant }`

### Endpoint Catalog

| API ID | Method & Path | Required Role | Request Payload | Response Payload | Success / Error Statuses |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **API-001** | `POST /api/v1/auth/login` | Public | `LoginRequest` (`email`, `password`) | `ApiResponse<AuthResponse>` (`token`, `tokenType`, `expiresInMs`, `userId`, `employeeId`, `email`, `role`) | `200`, `400`, `401` |
| **API-002** | `GET /api/v1/auth/me` | Authenticated | None | `ApiResponse<EmployeeResponse>` | `200`, `401` |
| **API-003** | `GET /api/v1/departments` | Authenticated | None | `ApiResponse<List<DepartmentResponse>>` | `200`, `401` |
| **API-004** | `GET /api/v1/departments/{id}` | Authenticated | Path `id` | `ApiResponse<DepartmentResponse>` | `200`, `401`, `404` |
| **API-005** | `POST /api/v1/employees` | `ADMIN` | `CreateEmployeeRequest` (`employeeCode`, `firstName`, `lastName`, `email`, `password`, `phone`, `designation`, `joinDate`, `role`, `departmentId`, `managerId`) | `ApiResponse<EmployeeResponse>` | `201`, `400`, `401`, `403`, `404`, `409` |
| **API-006** | `GET /api/v1/employees` | `ADMIN` | Query `page`, `size`, `sortBy`, `sortDir`, optional `active`, `departmentId` | `ApiResponse<PageResponse<EmployeeResponse>>` | `200`, `401`, `403` |
| **API-007** | `GET /api/v1/employees/{id}` | `ADMIN`, `MANAGER` (team/self), `EMPLOYEE` (self) | Path `id` | `ApiResponse<EmployeeResponse>` | `200`, `401`, `403`, `404` |
| **API-008** | `PUT /api/v1/employees/{id}` | `ADMIN` | `UpdateEmployeeRequest` (`firstName`, `lastName`, `phone`, `designation`, `role`, `departmentId`, `managerId`) | `ApiResponse<EmployeeResponse>` | `200`, `400`, `401`, `403`, `404`, `409` |
| **API-009** | `PATCH /api/v1/employees/{id}/manager` | `ADMIN` | `AssignManagerRequest` (`managerId`) | `ApiResponse<EmployeeResponse>` | `200`, `400`, `401`, `403`, `404`, `409` |
| **API-010** | `PATCH /api/v1/employees/{id}/deactivate` | `ADMIN` | Path `id` | `ApiResponse<EmployeeResponse>` | `200`, `401`, `403`, `404`, `409` |
| **API-011** | `GET /api/v1/employees/me` | Authenticated | None | `ApiResponse<EmployeeResponse>` | `200`, `401`, `404` |
| **API-012** | `GET /api/v1/employees/team` | `MANAGER` | Query `page`, `size` | `ApiResponse<PageResponse<EmployeeResponse>>` | `200`, `401`, `403` |
| **API-013** | `GET /api/v1/leave-balances/me` | Authenticated | Optional query `year` | `ApiResponse<List<LeaveBalanceResponse>>` | `200`, `401` |
| **API-014** | `GET /api/v1/leave-balances/employee/{employeeId}` | `ADMIN`, `MANAGER` (team/self), `EMPLOYEE` (self) | Path `employeeId`, optional query `year` | `ApiResponse<List<LeaveBalanceResponse>>` | `200`, `401`, `403`, `404` |
| **API-015** | `POST /api/v1/leaves` | Authenticated | `CreateLeaveRequest` (`leaveType`, `startDate`, `endDate`, `reason`) | `ApiResponse<LeaveRequestResponse>` | `201`, `400`, `401`, `409` |
| **API-016** | `GET /api/v1/leaves/me` | Authenticated | Query `page`, `size`, optional `status` | `ApiResponse<PageResponse<LeaveRequestResponse>>` | `200`, `401` |
| **API-017** | `GET /api/v1/leaves/{id}` | Authenticated (owner, assigned manager, or `ADMIN`) | Path `id` | `ApiResponse<LeaveRequestResponse>` | `200`, `401`, `403`, `404` |
| **API-018** | `PATCH /api/v1/leaves/{id}/cancel` | Authenticated (owner only) | Path `id` | `ApiResponse<LeaveRequestResponse>` | `200`, `401`, `403`, `404`, `409` |
| **API-019** | `GET /api/v1/leaves/team/pending` | `MANAGER` | Query `page`, `size` | `ApiResponse<PageResponse<LeaveRequestResponse>>` | `200`, `401`, `403` |
| **API-020** | `PATCH /api/v1/leaves/{id}/approve` | `MANAGER` (assigned manager only) | Path `id` | `ApiResponse<LeaveRequestResponse>` | `200`, `401`, `403`, `404`, `409` |
| **API-021** | `PATCH /api/v1/leaves/{id}/reject` | `MANAGER` (assigned manager only) | `RejectLeaveRequest` (`rejectionReason`) | `ApiResponse<LeaveRequestResponse>` | `200`, `400`, `401`, `403`, `404`, `409` |

---

## 16. Security Requirements

1. **Stateless Session Policy:** Spring Security operates with `SessionCreationPolicy.STATELESS`; no HTTP sessions or cookies are used.
2. **Password Storage:** All passwords are encoded with `BCryptPasswordEncoder` (minimum strength 10).
3. **JWT Configuration:** Tokens are signed with HMAC-SHA256 using an externalized `JWT_SECRET` environment variable (minimum 32 UTF-8 characters / 256 bits) and expire after a configurable duration (default 24 hours / `86400000` ms).
4. **Filter Chain Enforcement:** `JwtAuthenticationFilter` extracts the `Authorization: Bearer <token>` header, validates signature and expiration, reloads `UserDetails` to verify the account remains `active = true`, and populates `SecurityContextHolder`.
5. **Public Endpoints:** Only `/api/v1/auth/login`, `/swagger-ui/**`, `/swagger-ui.html`, and `/v3/api-docs/**` are permitted without authentication.
6. **Secrets Hygiene:** Database credentials and JWT signing keys must be injected via environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`) and excluded from version control via `.gitignore`.

---

## 17. Error Handling Requirements

All errors return a structured `ErrorResponse` JSON body:
`{ timestamp, status, error, message, path, validationErrors }`

| HTTP Status | Trigger Condition | Exception Class |
| :--- | :--- | :--- |
| `400 Bad Request` | Bean validation failure, malformed JSON, invalid parameter types, missing rejection reason, past/reversed dates | `MethodArgumentNotValidException`, `HttpMessageNotReadableException`, `IllegalArgumentException` |
| `401 Unauthorized` | Missing, malformed, or expired JWT; invalid login credentials; disabled user account | `AuthenticationException`, `BadCredentialsException`, `DisabledException` |
| `403 Forbidden` | Insufficient role (`@PreAuthorize`) or cross-scope access (e.g., employee viewing another user, manager approving non-team leave) | `AccessDeniedException`, `UnauthorizedActionException` |
| `404 Not Found` | Requested department, employee, leave balance, or leave request ID does not exist | `ResourceNotFoundException` |
| `409 Conflict` | Duplicate email/employee code, overlapping leave dates, insufficient leave balance, invalid status transition, self-manager assignment | `DuplicateResourceException`, `BusinessRuleException` |
| `500 Internal Server Error` | Unhandled server exception (logged internally; generic safe message returned to client) | `Exception` |

---

## 18. Testing and Quality Requirements

1. **Unit Tests (JUnit 5 + Mockito):**
   - `AuthServiceTest`: Verifies valid login token generation and rejection of disabled/invalid accounts.
   - `EmployeeServiceTest`: Verifies employee creation with 3 initial leave balances, duplicate detection, manager assignment constraints, and deactivation.
   - `LeaveRequestServiceTest`: Verifies date validation, single-year constraint, overlap detection, balance sufficiency checks, approval balance deduction, rejection reason requirement, non-team manager blocking, and pending-only cancellation.
2. **Integration Tests (Spring Boot Test + MockMvc + H2 PostgreSQL Mode + Flyway):**
   - `ElmsWorkflowIntegrationTest`: Executes end-to-end HTTP workflows covering Admin login, employee/manager creation, employee leave submission, manager team queue & approval/rejection, balance deduction verification, cancellation conflicts, and RBAC `401`/`403` enforcement.
3. **Quality Gate:** `./mvnw test` must pass 100% of unit and integration tests with zero skipped assertions prior to release.

---

## 19. Deployment Expectations

- **Runtime:** Java 21 LTS (or compatible JDK with `--release 21` bytecode target) packaged via Maven (`./mvnw package`) as an executable Spring Boot JAR.
- **Database:** PostgreSQL 15+ (compatible with Neon managed PostgreSQL over SSL: `sslmode=require`).
- **Migrations:** Flyway automatically applies `classpath:db/migration` scripts (`V1__init_schema.sql`, `V2__seed_initial_data.sql`) on application startup.
- **Configuration:** All environment-specific settings (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `SERVER_PORT`) are supplied via environment variables or `.env` (never hardcoded in source control).
- **API Verification:** OpenAPI specification and interactive Swagger UI are served at `/v3/api-docs` and `/swagger-ui.html`.

---

## 20. Assumptions and Constraints

1. **Single Organization:** ELMS operates for one organization; department and employee codes are globally unique.
2. **Annual Leave Entitlement:** Leave entitlements are fixed per year (`CASUAL = 12`, `SICK = 10`, `EARNED = 15`) and initialized on employee creation for the current calendar year. Automatic year-end rollover/carry-forward is outside MVP scope.
3. **Calendar-Day Counting:** Leave duration counts inclusive calendar days (`endDate - startDate + 1`) without company holiday calendars.
4. **Manager Role Requirement:** An employee's assigned manager must hold role `MANAGER` or `ADMIN` and be active.
5. **Initial Admin Account:** Flyway seeds an initial active `ADMIN` account and four baseline departments so an administrator can log in immediately after deployment.

---

## 21. MVP Completion Criteria

The ELMS MVP is considered complete when all of the following gates pass:

1. Project compiles cleanly under Java 21 (`./mvnw clean compile`) following the exact package structure (`config`, `controller`, `service`, `repository`, `entity`, `dto`, `mapper`, `security`, `exception`, `enums`).
2. Flyway successfully applies `V1` and `V2` migrations against PostgreSQL without errors.
3. All 21 REST endpoints (`API-001` through `API-021`) enforce RBAC, DTO validation, and uniform `ApiResponse`/`ErrorResponse` payloads.
4. All 13 business rules (`BR-001` through `BR-013`) are verified by automated unit and MockMvc integration tests (`./mvnw test` passes 100%).
5. Swagger UI (`/swagger-ui.html`) renders complete OpenAPI documentation with Bearer JWT support.
6. No secrets or `.env` files are committed to Git history.
