INSERT INTO departments (name, code, description)
VALUES ('Engineering', 'ENG', 'Software Engineering and Platform Architecture'),
       ('Human Resources', 'HR', 'People Operations and Talent Management'),
       ('Finance', 'FIN', 'Corporate Finance and Accounting'),
       ('Operations', 'OPS', 'Business Operations and Administration');

INSERT INTO users (email, password_hash, role, active)
VALUES ('admin@elms.com', '$2a$10$.nlQTKui7k0TK1QBy1mhye31aB0Gnn5JntzxwNRWmw8lVRGKZNJba', 'ADMIN', TRUE);

INSERT INTO employees (employee_code, first_name, last_name, phone, designation, join_date, active, user_id, department_id)
VALUES ('EMP-0001',
        'System',
        'Administrator',
        '+1-555-0100',
        'HR Administrator',
        CURRENT_DATE,
        TRUE,
        (SELECT id FROM users WHERE email = 'admin@elms.com'),
        (SELECT id FROM departments WHERE code = 'HR'));

INSERT INTO leave_balances (employee_id, leave_type, leave_year, total_days, used_days, version)
VALUES ((SELECT id FROM employees WHERE employee_code = 'EMP-0001'), 'CASUAL', CAST(EXTRACT(YEAR FROM CURRENT_DATE) AS INTEGER), 12, 0, 0),
       ((SELECT id FROM employees WHERE employee_code = 'EMP-0001'), 'SICK',   CAST(EXTRACT(YEAR FROM CURRENT_DATE) AS INTEGER), 10, 0, 0),
       ((SELECT id FROM employees WHERE employee_code = 'EMP-0001'), 'EARNED', CAST(EXTRACT(YEAR FROM CURRENT_DATE) AS INTEGER), 15, 0, 0);
