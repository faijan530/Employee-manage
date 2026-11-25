CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    email         VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT chk_users_role CHECK (role IN ('ADMIN', 'MANAGER', 'EMPLOYEE'))
);

CREATE INDEX idx_users_role ON users (role);

CREATE TABLE departments (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    code        VARCHAR(20)  NOT NULL,
    description VARCHAR(255),
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_departments_name UNIQUE (name),
    CONSTRAINT uk_departments_code UNIQUE (code)
);

CREATE TABLE employees (
    id            BIGSERIAL PRIMARY KEY,
    employee_code VARCHAR(30)  NOT NULL,
    first_name    VARCHAR(80)  NOT NULL,
    last_name     VARCHAR(80)  NOT NULL,
    phone         VARCHAR(20),
    designation   VARCHAR(100) NOT NULL,
    join_date     DATE         NOT NULL,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    user_id       BIGINT       NOT NULL,
    department_id BIGINT       NOT NULL,
    manager_id    BIGINT,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_employees_code UNIQUE (employee_code),
    CONSTRAINT uk_employees_user_id UNIQUE (user_id),
    CONSTRAINT fk_employees_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_employees_department FOREIGN KEY (department_id) REFERENCES departments (id),
    CONSTRAINT fk_employees_manager FOREIGN KEY (manager_id) REFERENCES employees (id),
    CONSTRAINT chk_employees_not_self_manager CHECK (manager_id IS NULL OR manager_id <> id)
);

CREATE INDEX idx_employees_department_id ON employees (department_id);
CREATE INDEX idx_employees_manager_id ON employees (manager_id);
CREATE INDEX idx_employees_active ON employees (active);

CREATE TABLE leave_balances (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT      NOT NULL,
    leave_type  VARCHAR(20) NOT NULL,
    leave_year  INTEGER     NOT NULL,
    total_days  INTEGER     NOT NULL,
    used_days   INTEGER     NOT NULL DEFAULT 0,
    version     BIGINT      NOT NULL DEFAULT 0,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_leave_balance_emp_type_year UNIQUE (employee_id, leave_type, leave_year),
    CONSTRAINT fk_leave_balances_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
    CONSTRAINT chk_leave_balances_type CHECK (leave_type IN ('CASUAL', 'SICK', 'EARNED')),
    CONSTRAINT chk_leave_balances_total_nonneg CHECK (total_days >= 0),
    CONSTRAINT chk_leave_balances_used_nonneg CHECK (used_days >= 0),
    CONSTRAINT chk_leave_balances_used_lte_total CHECK (used_days <= total_days)
);

CREATE INDEX idx_leave_balances_emp_year ON leave_balances (employee_id, leave_year);

CREATE TABLE leave_requests (
    id               BIGSERIAL PRIMARY KEY,
    employee_id      BIGINT       NOT NULL,
    leave_type       VARCHAR(20)  NOT NULL,
    start_date       DATE         NOT NULL,
    end_date         DATE         NOT NULL,
    total_days       INTEGER      NOT NULL,
    reason           VARCHAR(500) NOT NULL,
    status           VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    reviewed_by_id   BIGINT,
    reviewed_at      TIMESTAMP WITH TIME ZONE,
    rejection_reason VARCHAR(500),
    created_at       TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_leave_requests_employee FOREIGN KEY (employee_id) REFERENCES employees (id),
    CONSTRAINT fk_leave_requests_reviewer FOREIGN KEY (reviewed_by_id) REFERENCES employees (id),
    CONSTRAINT chk_leave_requests_type CHECK (leave_type IN ('CASUAL', 'SICK', 'EARNED')),
    CONSTRAINT chk_leave_requests_status CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')),
    CONSTRAINT chk_leave_requests_dates CHECK (end_date >= start_date),
    CONSTRAINT chk_leave_requests_days_pos CHECK (total_days > 0)
);

CREATE INDEX idx_leave_requests_emp_status ON leave_requests (employee_id, status);
CREATE INDEX idx_leave_requests_dates ON leave_requests (start_date, end_date);
