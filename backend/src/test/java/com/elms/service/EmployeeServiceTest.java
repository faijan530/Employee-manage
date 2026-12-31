package com.elms.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.elms.dto.request.AssignManagerRequest;
import com.elms.dto.request.CreateEmployeeRequest;
import com.elms.dto.response.EmployeeResponse;
import com.elms.entity.Department;
import com.elms.entity.Employee;
import com.elms.entity.LeaveBalance;
import com.elms.entity.User;
import com.elms.enums.Role;
import com.elms.exception.BusinessRuleException;
import com.elms.exception.DuplicateResourceException;
import com.elms.mapper.EmployeeMapper;
import com.elms.repository.DepartmentRepository;
import com.elms.repository.EmployeeRepository;
import com.elms.repository.LeaveBalanceRepository;
import com.elms.repository.UserRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock
    private EmployeeRepository employeeRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private DepartmentRepository departmentRepository;
    @Mock
    private LeaveBalanceRepository leaveBalanceRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private EmployeeMapper employeeMapper;

    @InjectMocks
    private EmployeeService employeeService;

    @Test
    void createEmployeeInitializesThreeLeaveBalances() {
        CreateEmployeeRequest request = new CreateEmployeeRequest(
                "emp-100",
                "Rohan",
                "Verma",
                "rohan@elms.com",
                "password123",
                "9999999999",
                "Software Engineer",
                LocalDate.now(),
                Role.EMPLOYEE,
                1L,
                null);

        Department dept = new Department("Engineering", "ENG", "Eng");
        ReflectionTestUtils.setField(dept, "id", 1L);

        when(userRepository.existsByEmailIgnoreCase("rohan@elms.com")).thenReturn(false);
        when(employeeRepository.existsByEmployeeCodeIgnoreCase("EMP-100")).thenReturn(false);
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(dept));
        when(passwordEncoder.encode("password123")).thenReturn("bcrypt-hash");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            ReflectionTestUtils.setField(u, "id", 5L);
            return u;
        });
        when(employeeRepository.save(any(Employee.class))).thenAnswer(inv -> {
            Employee e = inv.getArgument(0);
            ReflectionTestUtils.setField(e, "id", 10L);
            return e;
        });
        when(employeeMapper.toResponse(any(Employee.class))).thenReturn(
                new EmployeeResponse(10L, "EMP-100", "Rohan", "Verma", "rohan@elms.com",
                        "9999999999", "Software Engineer", LocalDate.now(), true, Role.EMPLOYEE,
                        1L, "Engineering", "ENG", null, null, null, null));

        EmployeeResponse response = employeeService.createEmployee(request);

        assertThat(response.employeeCode()).isEqualTo("EMP-100");
        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<LeaveBalance>> balancesCaptor = ArgumentCaptor.forClass(List.class);
        verify(leaveBalanceRepository).saveAll(balancesCaptor.capture());
        assertThat(balancesCaptor.getValue()).hasSize(3);
    }

    @Test
    void createEmployeeRejectsDuplicateEmail() {
        CreateEmployeeRequest request = new CreateEmployeeRequest(
                "EMP-101", "A", "B", "dup@elms.com", "password123",
                null, "Dev", LocalDate.now(), Role.EMPLOYEE, 1L, null);

        when(userRepository.existsByEmailIgnoreCase("dup@elms.com")).thenReturn(true);

        assertThatThrownBy(() -> employeeService.createEmployee(request))
                .isInstanceOf(DuplicateResourceException.class);
    }

    @Test
    void assignManagerRejectsSelfAssignment() {
        Employee emp = buildEmployee(10L, Role.MANAGER, true);
        when(employeeRepository.findDetailedById(10L)).thenReturn(Optional.of(emp));

        assertThatThrownBy(() -> employeeService.assignManager(10L, new AssignManagerRequest(10L)))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void assignManagerRejectsEmployeeRoleAsManager() {
        Employee emp = buildEmployee(10L, Role.EMPLOYEE, true);
        Employee candidate = buildEmployee(11L, Role.EMPLOYEE, true);

        when(employeeRepository.findDetailedById(10L)).thenReturn(Optional.of(emp));
        when(employeeRepository.findDetailedById(11L)).thenReturn(Optional.of(candidate));

        assertThatThrownBy(() -> employeeService.assignManager(10L, new AssignManagerRequest(11L)))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void deactivateEmployeeTurnsOffEmployeeAndUser() {
        Employee emp = buildEmployee(10L, Role.EMPLOYEE, true);
        when(employeeRepository.findDetailedById(10L)).thenReturn(Optional.of(emp));
        when(employeeRepository.save(emp)).thenReturn(emp);
        when(employeeMapper.toResponse(emp)).thenReturn(null);

        employeeService.deactivateEmployee(10L);

        assertThat(emp.isActive()).isFalse();
        assertThat(emp.getUser().isActive()).isFalse();
        verify(employeeRepository).save(emp);
    }

    @Test
    void assignManagerRejectsDirectCircularHierarchy() {
        Employee managerA = buildEmployee(10L, Role.MANAGER, true);
        Employee managerB = buildEmployee(20L, Role.MANAGER, true);
        managerB.setManager(managerA);

        when(employeeRepository.findDetailedById(10L)).thenReturn(Optional.of(managerA));
        when(employeeRepository.findDetailedById(20L)).thenReturn(Optional.of(managerB));

        assertThatThrownBy(() -> employeeService.assignManager(10L, new AssignManagerRequest(20L)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("Circular");
    }

    @Test
    void assignManagerRejectsIndirectCircularHierarchy() {
        Employee managerA = buildEmployee(10L, Role.MANAGER, true);
        Employee managerB = buildEmployee(20L, Role.MANAGER, true);
        Employee managerC = buildEmployee(30L, Role.MANAGER, true);
        managerB.setManager(managerA);
        managerC.setManager(managerB);

        when(employeeRepository.findDetailedById(10L)).thenReturn(Optional.of(managerA));
        when(employeeRepository.findDetailedById(30L)).thenReturn(Optional.of(managerC));
        when(employeeRepository.findDetailedById(20L)).thenReturn(Optional.of(managerB));

        assertThatThrownBy(() -> employeeService.assignManager(10L, new AssignManagerRequest(30L)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("Circular");
    }

    @Test
    void assignManagerRejectsInactiveManager() {
        Employee emp = buildEmployee(10L, Role.EMPLOYEE, true);
        Employee inactiveMgr = buildEmployee(20L, Role.MANAGER, false);

        when(employeeRepository.findDetailedById(10L)).thenReturn(Optional.of(emp));
        when(employeeRepository.findDetailedById(20L)).thenReturn(Optional.of(inactiveMgr));

        assertThatThrownBy(() -> employeeService.assignManager(10L, new AssignManagerRequest(20L)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("active");
    }

    private Employee buildEmployee(Long id, Role role, boolean active) {
        User user = new User("u" + id + "@elms.com", "hash", role);
        user.setActive(active);
        Employee employee = new Employee();
        ReflectionTestUtils.setField(employee, "id", id);
        employee.setActive(active);
        employee.setUser(user);
        return employee;
    }
}
