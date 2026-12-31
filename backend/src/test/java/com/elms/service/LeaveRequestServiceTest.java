package com.elms.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.elms.dto.request.CreateLeaveRequest;
import com.elms.dto.request.RejectLeaveRequest;
import com.elms.entity.Department;
import com.elms.entity.Employee;
import com.elms.entity.LeaveBalance;
import com.elms.entity.LeaveRequest;
import com.elms.entity.User;
import com.elms.enums.LeaveStatus;
import com.elms.enums.LeaveType;
import com.elms.enums.Role;
import com.elms.exception.BusinessRuleException;
import com.elms.exception.UnauthorizedActionException;
import com.elms.mapper.LeaveRequestMapper;
import com.elms.repository.EmployeeRepository;
import com.elms.repository.LeaveBalanceRepository;
import com.elms.repository.LeaveRequestRepository;
import com.elms.security.CustomUserDetails;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class LeaveRequestServiceTest {

    @Mock
    private LeaveRequestRepository leaveRequestRepository;
    @Mock
    private LeaveBalanceRepository leaveBalanceRepository;
    @Mock
    private EmployeeRepository employeeRepository;
    @Mock
    private LeaveRequestMapper leaveRequestMapper;

    @InjectMocks
    private LeaveRequestService leaveRequestService;

    @Test
    void submitLeaveRejectsPastStartDate() {
        Employee emp = buildEmployee(1L, Role.EMPLOYEE, null);
        CustomUserDetails principal = toPrincipal(emp);
        when(employeeRepository.findDetailedById(1L)).thenReturn(Optional.of(emp));

        CreateLeaveRequest request = new CreateLeaveRequest(
                LeaveType.CASUAL, LocalDate.now().minusDays(1), LocalDate.now().plusDays(1), "Trip");

        assertThatThrownBy(() -> leaveRequestService.submitLeave(request, principal))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void submitLeaveRejectsCrossYearRange() {
        Employee emp = buildEmployee(1L, Role.EMPLOYEE, null);
        CustomUserDetails principal = toPrincipal(emp);
        when(employeeRepository.findDetailedById(1L)).thenReturn(Optional.of(emp));

        LocalDate start = LocalDate.of(LocalDate.now().getYear() + 1, 12, 30);
        LocalDate end = start.plusDays(4);
        CreateLeaveRequest request = new CreateLeaveRequest(LeaveType.EARNED, start, end, "Holiday");

        assertThatThrownBy(() -> leaveRequestService.submitLeave(request, principal))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void submitLeaveRejectsOverlappingDates() {
        Employee emp = buildEmployee(1L, Role.EMPLOYEE, null);
        CustomUserDetails principal = toPrincipal(emp);
        LocalDate start = LocalDate.now().plusDays(2);
        LocalDate end = start.plusDays(1);

        when(employeeRepository.findDetailedById(1L)).thenReturn(Optional.of(emp));
        when(leaveRequestRepository.existsOverlappingLeave(eq(1L), anyCollection(), eq(start), eq(end)))
                .thenReturn(true);

        CreateLeaveRequest request = new CreateLeaveRequest(LeaveType.CASUAL, start, end, "Personal");

        assertThatThrownBy(() -> leaveRequestService.submitLeave(request, principal))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void approveLeaveDeductsBalanceAndMarksApproved() {
        Employee manager = buildEmployee(10L, Role.MANAGER, null);
        Employee emp = buildEmployee(20L, Role.EMPLOYEE, manager);
        CustomUserDetails managerPrincipal = toPrincipal(manager);

        LocalDate start = LocalDate.now().plusDays(3);
        LeaveRequest leave = buildLeave(100L, emp, LeaveType.CASUAL, start, start.plusDays(2), LeaveStatus.PENDING);
        LeaveBalance balance = new LeaveBalance(emp, LeaveType.CASUAL, start.getYear(), 12);

        when(leaveRequestRepository.findDetailedByIdForUpdate(100L)).thenReturn(Optional.of(leave));
        when(leaveBalanceRepository.findForUpdate(20L, LeaveType.CASUAL, start.getYear()))
                .thenReturn(Optional.of(balance));
        when(employeeRepository.findById(10L)).thenReturn(Optional.of(manager));
        when(leaveRequestRepository.save(leave)).thenReturn(leave);
        when(leaveRequestMapper.toResponse(leave)).thenReturn(null);

        leaveRequestService.approveLeave(100L, managerPrincipal);

        assertThat(leave.getStatus()).isEqualTo(LeaveStatus.APPROVED);
        assertThat(leave.getReviewedBy()).isEqualTo(manager);
        assertThat(balance.getUsedDays()).isEqualTo(3);
        verify(leaveBalanceRepository).save(balance);
    }

    @Test
    void rejectLeaveDoesNotDeductBalance() {
        Employee manager = buildEmployee(10L, Role.MANAGER, null);
        Employee emp = buildEmployee(20L, Role.EMPLOYEE, manager);
        CustomUserDetails managerPrincipal = toPrincipal(manager);

        LocalDate start = LocalDate.now().plusDays(3);
        LeaveRequest leave = buildLeave(100L, emp, LeaveType.SICK, start, start, LeaveStatus.PENDING);

        when(leaveRequestRepository.findDetailedByIdForUpdate(100L)).thenReturn(Optional.of(leave));
        when(employeeRepository.findById(10L)).thenReturn(Optional.of(manager));
        when(leaveRequestRepository.save(leave)).thenReturn(leave);
        when(leaveRequestMapper.toResponse(leave)).thenReturn(null);

        leaveRequestService.rejectLeave(100L, new RejectLeaveRequest("Release deadline"), managerPrincipal);

        assertThat(leave.getStatus()).isEqualTo(LeaveStatus.REJECTED);
        assertThat(leave.getRejectionReason()).isEqualTo("Release deadline");
        assertThat(leave.getReviewedBy()).isEqualTo(manager);
    }

    @Test
    void approveLeaveBlocksNonAssignedManager() {
        Employee manager = buildEmployee(10L, Role.MANAGER, null);
        Employee otherManager = buildEmployee(99L, Role.MANAGER, null);
        Employee emp = buildEmployee(20L, Role.EMPLOYEE, otherManager);
        CustomUserDetails managerPrincipal = toPrincipal(manager);

        LocalDate start = LocalDate.now().plusDays(3);
        LeaveRequest leave = buildLeave(100L, emp, LeaveType.CASUAL, start, start, LeaveStatus.PENDING);

        when(leaveRequestRepository.findDetailedByIdForUpdate(100L)).thenReturn(Optional.of(leave));

        assertThatThrownBy(() -> leaveRequestService.approveLeave(100L, managerPrincipal))
                .isInstanceOf(UnauthorizedActionException.class);
    }

    @Test
    void cancelLeaveRejectsAlreadyApprovedRequest() {
        Employee emp = buildEmployee(20L, Role.EMPLOYEE, null);
        CustomUserDetails principal = toPrincipal(emp);
        LocalDate start = LocalDate.now().plusDays(3);
        LeaveRequest leave = buildLeave(100L, emp, LeaveType.CASUAL, start, start, LeaveStatus.APPROVED);

        when(leaveRequestRepository.findDetailedByIdForUpdate(100L)).thenReturn(Optional.of(leave));

        assertThatThrownBy(() -> leaveRequestService.cancelLeave(100L, principal))
                .isInstanceOf(BusinessRuleException.class);
    }

    private CustomUserDetails toPrincipal(Employee emp) {
        return new CustomUserDetails(
                emp.getId(),
                emp.getId(),
                emp.getUser().getEmail(),
                emp.getUser().getPasswordHash(),
                emp.getUser().getRole(),
                emp.isActive());
    }

    private Employee buildEmployee(Long id, Role role, Employee manager) {
        User user = new User("emp" + id + "@elms.com", "hash", role);
        Department dept = new Department("Engineering", "ENG", "Eng");
        Employee emp = new Employee();
        ReflectionTestUtils.setField(emp, "id", id);
        emp.setActive(true);
        emp.setFirstName("First" + id);
        emp.setLastName("Last");
        emp.setUser(user);
        emp.setDepartment(dept);
        emp.setManager(manager);
        return emp;
    }

    private LeaveRequest buildLeave(
            Long id, Employee emp, LeaveType type, LocalDate start, LocalDate end, LeaveStatus status) {
        LeaveRequest lr = new LeaveRequest();
        ReflectionTestUtils.setField(lr, "id", id);
        lr.setEmployee(emp);
        lr.setLeaveType(type);
        lr.setStartDate(start);
        lr.setEndDate(end);
        lr.setTotalDays((int) (end.toEpochDay() - start.toEpochDay()) + 1);
        lr.setReason("Reason");
        lr.setStatus(status);
        return lr;
    }
}
