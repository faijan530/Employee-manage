package com.elms.service;

import com.elms.dto.request.AssignManagerRequest;
import com.elms.dto.request.CreateEmployeeRequest;
import com.elms.dto.request.UpdateEmployeeRequest;
import com.elms.dto.response.EmployeeResponse;
import com.elms.dto.response.PageResponse;
import com.elms.entity.Department;
import com.elms.entity.Employee;
import com.elms.entity.LeaveBalance;
import com.elms.entity.User;
import com.elms.enums.LeaveType;
import com.elms.enums.Role;
import com.elms.exception.BusinessRuleException;
import com.elms.exception.DuplicateResourceException;
import com.elms.exception.ResourceNotFoundException;
import com.elms.exception.UnauthorizedActionException;
import com.elms.mapper.EmployeeMapper;
import com.elms.repository.DepartmentRepository;
import com.elms.repository.EmployeeRepository;
import com.elms.repository.LeaveBalanceRepository;
import com.elms.repository.UserRepository;
import com.elms.security.CustomUserDetails;
import java.time.Year;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EmployeeService {

    private static final int MAX_PAGE_SIZE = 100;

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmployeeMapper employeeMapper;

    public EmployeeService(
            EmployeeRepository employeeRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            LeaveBalanceRepository leaveBalanceRepository,
            PasswordEncoder passwordEncoder,
            EmployeeMapper employeeMapper) {
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.leaveBalanceRepository = leaveBalanceRepository;
        this.passwordEncoder = passwordEncoder;
        this.employeeMapper = employeeMapper;
    }

    @Transactional
    public EmployeeResponse createEmployee(CreateEmployeeRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        String normalizedCode = request.employeeCode().trim().toUpperCase();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("Email already exists: " + normalizedEmail);
        }
        if (employeeRepository.existsByEmployeeCodeIgnoreCase(normalizedCode)) {
            throw new DuplicateResourceException("Employee code already exists: " + normalizedCode);
        }

        Department department = findDepartment(request.departmentId());
        Employee manager = request.managerId() != null
                ? resolveValidManager(request.managerId(), null)
                : null;

        User user = new User(
                normalizedEmail,
                passwordEncoder.encode(request.password()),
                request.role());
        User savedUser = userRepository.save(user);

        Employee employee = new Employee();
        employee.setEmployeeCode(normalizedCode);
        employee.setFirstName(request.firstName().trim());
        employee.setLastName(request.lastName().trim());
        employee.setPhone(request.phone() != null ? request.phone().trim() : null);
        employee.setDesignation(request.designation().trim());
        employee.setJoinDate(request.joinDate());
        employee.setActive(true);
        employee.setUser(savedUser);
        employee.setDepartment(department);
        employee.setManager(manager);

        Employee savedEmployee = employeeRepository.save(employee);
        initializeAnnualLeaveBalances(savedEmployee, Year.now().getValue());
        return employeeMapper.toResponse(savedEmployee);
    }

    @Transactional(readOnly = true)
    public PageResponse<EmployeeResponse> getAllEmployees(
            Boolean active, Long departmentId, String search, Pageable pageable) {
        Pageable bounded = clampPageSize(pageable);
        String searchPattern = toSearchPattern(search);
        return PageResponse.from(
                employeeRepository.findAllFiltered(active, departmentId, searchPattern, bounded)
                        .map(employeeMapper::toResponse));
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getEmployeeById(Long id, CustomUserDetails principal) {
        Employee employee = findDetailedEmployee(id);
        enforceEmployeeReadAccess(employee, principal);
        return employeeMapper.toResponse(employee);
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getMyProfile(CustomUserDetails principal) {
        Employee employee = employeeRepository.findByUserId(principal.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated employee profile not found"));
        return employeeMapper.toResponse(employee);
    }

    @Transactional(readOnly = true)
    public PageResponse<EmployeeResponse> getTeamEmployees(
            CustomUserDetails principal, Pageable pageable) {
        Long managerEmployeeId = requireEmployeeId(principal);
        Pageable bounded = clampPageSize(pageable);
        return PageResponse.from(
                employeeRepository.findByManagerId(managerEmployeeId, bounded)
                        .map(employeeMapper::toResponse));
    }

    @Transactional
    public EmployeeResponse updateEmployee(Long id, UpdateEmployeeRequest request) {
        Employee employee = findDetailedEmployee(id);
        Department department = findDepartment(request.departmentId());
        Employee manager = request.managerId() != null
                ? resolveValidManager(request.managerId(), id)
                : null;

        employee.setFirstName(request.firstName().trim());
        employee.setLastName(request.lastName().trim());
        employee.setPhone(request.phone() != null ? request.phone().trim() : null);
        employee.setDesignation(request.designation().trim());
        employee.setDepartment(department);
        employee.setManager(manager);
        employee.getUser().setRole(request.role());

        Employee updated = employeeRepository.save(employee);
        return employeeMapper.toResponse(updated);
    }

    @Transactional
    public EmployeeResponse assignManager(Long id, AssignManagerRequest request) {
        Employee employee = findDetailedEmployee(id);
        Employee manager = resolveValidManager(request.managerId(), id);
        employee.setManager(manager);
        Employee updated = employeeRepository.save(employee);
        return employeeMapper.toResponse(updated);
    }

    @Transactional
    public EmployeeResponse deactivateEmployee(Long id) {
        Employee employee = findDetailedEmployee(id);
        if (!employee.isActive()) {
            throw new BusinessRuleException("Employee account is already deactivated");
        }
        employee.setActive(false);
        employee.getUser().setActive(false);
        Employee updated = employeeRepository.save(employee);
        return employeeMapper.toResponse(updated);
    }

    private void initializeAnnualLeaveBalances(Employee employee, int year) {
        List<LeaveBalance> balances = new ArrayList<>();
        for (LeaveType leaveType : LeaveType.values()) {
            balances.add(new LeaveBalance(
                    employee, leaveType, year, leaveType.getDefaultAnnualQuota()));
        }
        leaveBalanceRepository.saveAll(balances);
    }

    private Employee resolveValidManager(Long managerId, Long targetEmployeeId) {
        if (targetEmployeeId != null && targetEmployeeId.equals(managerId)) {
            throw new BusinessRuleException("An employee cannot be assigned as their own manager");
        }
        Employee manager = employeeRepository.findDetailedById(managerId)
                .orElseThrow(() -> new ResourceNotFoundException("Manager not found with ID: " + managerId));
        if (!manager.isActive() || !manager.getUser().isActive()) {
            throw new BusinessRuleException("Assigned manager must be an active employee");
        }
        Role managerRole = manager.getUser().getRole();
        if (managerRole != Role.MANAGER && managerRole != Role.ADMIN) {
            throw new BusinessRuleException("Assigned manager must hold MANAGER or ADMIN role");
        }
        if (targetEmployeeId != null) {
            preventCircularHierarchy(targetEmployeeId, manager);
        }
        return manager;
    }

    private void preventCircularHierarchy(Long targetEmployeeId, Employee candidateManager) {
        Set<Long> visited = new HashSet<>();
        Employee current = candidateManager;
        while (current != null) {
            Long currentId = current.getId();
            if (currentId == null || !visited.add(currentId)) {
                break;
            }
            if (targetEmployeeId.equals(currentId)) {
                throw new BusinessRuleException(
                        "Circular manager hierarchy detected: employee cannot report to their own subordinate");
            }
            Employee next = current.getManager();
            if (next != null && next.getId() != null) {
                current = employeeRepository.findDetailedById(next.getId()).orElse(null);
            } else {
                current = null;
            }
        }
    }

    private String toSearchPattern(String search) {
        if (search == null || search.isBlank()) {
            return null;
        }
        String escaped = search.trim().toLowerCase()
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
        return "%" + escaped + "%";
    }

    private void enforceEmployeeReadAccess(Employee target, CustomUserDetails principal) {
        Role role = principal.getRole();
        if (role == Role.ADMIN) {
            return;
        }
        Long currentEmpId = principal.getEmployeeId();
        if (currentEmpId != null && currentEmpId.equals(target.getId())) {
            return;
        }
        if (role == Role.MANAGER
                && target.getManager() != null
                && target.getManager().getId().equals(currentEmpId)) {
            return;
        }
        throw new UnauthorizedActionException("You are not authorized to view this employee profile");
    }

    private Employee findDetailedEmployee(Long id) {
        return employeeRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + id));
    }

    private Department findDepartment(Long departmentId) {
        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + departmentId));
    }

    private Long requireEmployeeId(CustomUserDetails principal) {
        if (principal.getEmployeeId() == null) {
            throw new ResourceNotFoundException("Employee profile not found for current user");
        }
        return principal.getEmployeeId();
    }

    private Pageable clampPageSize(Pageable pageable) {
        int size = Math.min(Math.max(pageable.getPageSize(), 1), MAX_PAGE_SIZE);
        Sort sort = pageable.getSort().isSorted()
                ? pageable.getSort()
                : Sort.by(Sort.Direction.ASC, "id");
        return PageRequest.of(pageable.getPageNumber(), size, sort);
    }
}
