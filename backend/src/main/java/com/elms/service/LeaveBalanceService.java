package com.elms.service;

import com.elms.dto.response.LeaveBalanceResponse;
import com.elms.entity.Employee;
import com.elms.enums.Role;
import com.elms.exception.ResourceNotFoundException;
import com.elms.exception.UnauthorizedActionException;
import com.elms.mapper.LeaveBalanceMapper;
import com.elms.repository.EmployeeRepository;
import com.elms.repository.LeaveBalanceRepository;
import com.elms.security.CustomUserDetails;
import java.time.Year;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class LeaveBalanceService {

    private final LeaveBalanceRepository leaveBalanceRepository;
    private final EmployeeRepository employeeRepository;
    private final LeaveBalanceMapper leaveBalanceMapper;

    public LeaveBalanceService(
            LeaveBalanceRepository leaveBalanceRepository,
            EmployeeRepository employeeRepository,
            LeaveBalanceMapper leaveBalanceMapper) {
        this.leaveBalanceRepository = leaveBalanceRepository;
        this.employeeRepository = employeeRepository;
        this.leaveBalanceMapper = leaveBalanceMapper;
    }

    public List<LeaveBalanceResponse> getMyBalances(CustomUserDetails principal, Integer year) {
        Long employeeId = principal.getEmployeeId();
        if (employeeId == null) {
            throw new ResourceNotFoundException("Employee profile not found for current user");
        }
        int targetYear = resolveYear(year);
        return leaveBalanceRepository.findByEmployeeIdAndLeaveYearOrderByLeaveTypeAsc(employeeId, targetYear)
                .stream()
                .map(leaveBalanceMapper::toResponse)
                .toList();
    }

    public List<LeaveBalanceResponse> getEmployeeBalances(
            Long employeeId, Integer year, CustomUserDetails principal) {
        Employee target = employeeRepository.findDetailedById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + employeeId));
        enforceReadAccess(target, principal);
        int targetYear = resolveYear(year);
        return leaveBalanceRepository.findByEmployeeIdAndLeaveYearOrderByLeaveTypeAsc(employeeId, targetYear)
                .stream()
                .map(leaveBalanceMapper::toResponse)
                .toList();
    }

    private int resolveYear(Integer year) {
        return year != null ? year : Year.now().getValue();
    }

    private void enforceReadAccess(Employee target, CustomUserDetails principal) {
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
        throw new UnauthorizedActionException("You are not authorized to view leave balances for this employee");
    }
}
