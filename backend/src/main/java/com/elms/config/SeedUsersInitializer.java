package com.elms.config;

import com.elms.entity.Department;
import com.elms.entity.Employee;
import com.elms.entity.LeaveBalance;
import com.elms.entity.User;
import com.elms.enums.LeaveType;
import com.elms.enums.Role;
import com.elms.repository.DepartmentRepository;
import com.elms.repository.EmployeeRepository;
import com.elms.repository.LeaveBalanceRepository;
import com.elms.repository.UserRepository;
import java.time.LocalDate;
import java.time.Year;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@EnableConfigurationProperties(SeedUsersProperties.class)
public class SeedUsersInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedUsersInitializer.class);

    private final SeedUsersProperties seedUsersProperties;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final PasswordEncoder passwordEncoder;

    public SeedUsersInitializer(
            SeedUsersProperties seedUsersProperties,
            UserRepository userRepository,
            EmployeeRepository employeeRepository,
            DepartmentRepository departmentRepository,
            LeaveBalanceRepository leaveBalanceRepository,
            PasswordEncoder passwordEncoder) {
        this.seedUsersProperties = seedUsersProperties;
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
        this.leaveBalanceRepository = leaveBalanceRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        syncAccount(seedUsersProperties.getAdmin(), Role.ADMIN, "EMP-0001", "System", "Administrator",
                "HR Administrator", "HR", null);
        Employee manager = syncAccount(seedUsersProperties.getManager(), Role.MANAGER, "EMP-1001", "Default",
                "Manager", "Engineering Manager", "ENG", null);
        syncAccount(seedUsersProperties.getEmployee(), Role.EMPLOYEE, "EMP-1002", "Default", "Employee",
                "Software Engineer", "ENG", manager);
    }

    private Employee syncAccount(
            SeedUsersProperties.Account account,
            Role role,
            String preferredEmployeeCode,
            String firstName,
            String lastName,
            String designation,
            String preferredDeptCode,
            Employee defaultManager) {
        if (account == null || !account.isConfigured()) {
            return null;
        }

        String normalizedEmail = account.getEmail().trim().toLowerCase();
        String encodedPassword = passwordEncoder.encode(account.getPassword());

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail).orElse(null);
        boolean isNewUser = (user == null);
        if (isNewUser) {
            user = new User(normalizedEmail, encodedPassword, role);
        } else {
            user.setPasswordHash(encodedPassword);
            user.setRole(role);
            user.setActive(true);
        }
        user = userRepository.save(user);

        Employee employee = employeeRepository.findByUserId(user.getId()).orElse(null);
        if (employee == null) {
            Department department = resolveDepartment(preferredDeptCode);
            employee = new Employee();
            employee.setEmployeeCode(generateUniqueCode(preferredEmployeeCode));
            employee.setFirstName(firstName);
            employee.setLastName(lastName);
            employee.setDesignation(designation);
            employee.setJoinDate(LocalDate.now());
            employee.setActive(true);
            employee.setUser(user);
            employee.setDepartment(department);
            employee.setManager(defaultManager);
            employee = employeeRepository.save(employee);
            provisionBalances(employee);
            log.info("Created seeded {} account for {}", role, normalizedEmail);
        } else {
            if (employee.getManager() == null && defaultManager != null
                    && !defaultManager.getId().equals(employee.getId())) {
                employee.setManager(defaultManager);
                employee = employeeRepository.save(employee);
            }
            if (!employee.isActive()) {
                employee.setActive(true);
                employee = employeeRepository.save(employee);
            }
            log.info("Synced credentials from environment for {} account {}", role, normalizedEmail);
        }

        return employee;
    }

    private Department resolveDepartment(String preferredCode) {
        List<Department> departments = departmentRepository.findAllByOrderByNameAsc();
        return departments.stream()
                .filter(d -> preferredCode.equalsIgnoreCase(d.getCode()))
                .findFirst()
                .orElseGet(() -> departments.stream()
                        .findFirst()
                        .orElseThrow(() -> new IllegalStateException("No departments found in database")));
    }

    private String generateUniqueCode(String preferredCode) {
        if (!employeeRepository.existsByEmployeeCodeIgnoreCase(preferredCode)) {
            return preferredCode;
        }
        int suffix = 1;
        while (employeeRepository.existsByEmployeeCodeIgnoreCase(preferredCode + "-" + suffix)) {
            suffix++;
        }
        return preferredCode + "-" + suffix;
    }

    private void provisionBalances(Employee employee) {
        int currentYear = Year.now().getValue();
        List<LeaveBalance> existing = leaveBalanceRepository
                .findByEmployeeIdAndLeaveYearOrderByLeaveTypeAsc(employee.getId(), currentYear);
        if (!existing.isEmpty()) {
            return;
        }
        leaveBalanceRepository.saveAll(List.of(
                new LeaveBalance(employee, LeaveType.CASUAL, currentYear, 12),
                new LeaveBalance(employee, LeaveType.SICK, currentYear, 10),
                new LeaveBalance(employee, LeaveType.EARNED, currentYear, 15)
        ));
    }
}
