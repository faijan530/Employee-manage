package com.elms.service;

import com.elms.dto.request.CreateLeaveRequest;
import com.elms.dto.request.RejectLeaveRequest;
import com.elms.dto.response.LeaveRequestResponse;
import com.elms.dto.response.PageResponse;
import com.elms.entity.Employee;
import com.elms.entity.LeaveBalance;
import com.elms.entity.LeaveRequest;
import com.elms.enums.LeaveStatus;
import com.elms.enums.Role;
import com.elms.exception.BusinessRuleException;
import com.elms.exception.ResourceNotFoundException;
import com.elms.exception.UnauthorizedActionException;
import com.elms.mapper.LeaveRequestMapper;
import com.elms.repository.EmployeeRepository;
import com.elms.repository.LeaveBalanceRepository;
import com.elms.repository.LeaveRequestRepository;
import com.elms.security.CustomUserDetails;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LeaveRequestService {

    private static final int MAX_PAGE_SIZE = 100;
    private static final List<LeaveStatus> ACTIVE_STATUSES =
            List.of(LeaveStatus.PENDING, LeaveStatus.APPROVED);

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final EmployeeRepository employeeRepository;
    private final LeaveRequestMapper leaveRequestMapper;

    public LeaveRequestService(
            LeaveRequestRepository leaveRequestRepository,
            LeaveBalanceRepository leaveBalanceRepository,
            EmployeeRepository employeeRepository,
            LeaveRequestMapper leaveRequestMapper) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.leaveBalanceRepository = leaveBalanceRepository;
        this.employeeRepository = employeeRepository;
        this.leaveRequestMapper = leaveRequestMapper;
    }

    @Transactional
    public LeaveRequestResponse submitLeave(
            CreateLeaveRequest request, CustomUserDetails principal) {
        Long employeeId = requireEmployeeId(principal);
        Employee employee = employeeRepository.findDetailedById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + employeeId));

        validateDates(request.startDate(), request.endDate());
        int totalDays = calculateDays(request.startDate(), request.endDate());
        int leaveYear = request.startDate().getYear();

        boolean overlaps = leaveRequestRepository.existsOverlappingLeave(
                employeeId, ACTIVE_STATUSES, request.startDate(), request.endDate());
        if (overlaps) {
            throw new BusinessRuleException("Leave request overlaps with an existing pending or approved leave");
        }

        LeaveBalance balance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeAndLeaveYear(employeeId, request.leaveType(), leaveYear)
                .orElseThrow(() -> new BusinessRuleException(
                        "No leave balance found for " + request.leaveType() + " in " + leaveYear));

        if (balance.getRemainingDays() < totalDays) {
            throw new BusinessRuleException(
                    "Insufficient " + request.leaveType() + " leave balance. Available: "
                            + balance.getRemainingDays() + ", requested: " + totalDays);
        }

        LeaveRequest leaveRequest = new LeaveRequest();
        leaveRequest.setEmployee(employee);
        leaveRequest.setLeaveType(request.leaveType());
        leaveRequest.setStartDate(request.startDate());
        leaveRequest.setEndDate(request.endDate());
        leaveRequest.setTotalDays(totalDays);
        leaveRequest.setReason(request.reason().trim());
        leaveRequest.setStatus(LeaveStatus.PENDING);

        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);
        return leaveRequestMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<LeaveRequestResponse> getMyLeaves(
            CustomUserDetails principal, LeaveStatus status, Pageable pageable) {
        Long employeeId = requireEmployeeId(principal);
        Pageable bounded = clampPageSize(pageable, Sort.by(Sort.Direction.DESC, "createdAt"));
        return PageResponse.from(
                leaveRequestRepository.findByEmployeeIdAndOptionalStatus(employeeId, status, bounded)
                        .map(leaveRequestMapper::toResponse));
    }

    @Transactional(readOnly = true)
    public LeaveRequestResponse getLeaveById(Long id, CustomUserDetails principal) {
        LeaveRequest leaveRequest = findDetailedLeave(id);
        enforceReadAccess(leaveRequest, principal);
        return leaveRequestMapper.toResponse(leaveRequest);
    }

    @Transactional
    public LeaveRequestResponse cancelLeave(Long id, CustomUserDetails principal) {
        Long employeeId = requireEmployeeId(principal);
        LeaveRequest leaveRequest = leaveRequestRepository.findDetailedByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found with ID: " + id));

        if (!leaveRequest.getEmployee().getId().equals(employeeId)) {
            throw new UnauthorizedActionException("You can only cancel your own leave requests");
        }
        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {
            throw new BusinessRuleException(
                    "Only pending leave requests can be cancelled. Current status: " + leaveRequest.getStatus());
        }

        leaveRequest.setStatus(LeaveStatus.CANCELLED);
        return leaveRequestMapper.toResponse(leaveRequestRepository.save(leaveRequest));
    }

    @Transactional(readOnly = true)
    public PageResponse<LeaveRequestResponse> getPendingTeamLeaves(
            CustomUserDetails principal, Pageable pageable) {
        Long managerId = requireEmployeeId(principal);
        Pageable bounded = clampPageSize(pageable, Sort.by(Sort.Direction.ASC, "createdAt"));
        return PageResponse.from(
                leaveRequestRepository.findByManagerIdAndStatus(managerId, LeaveStatus.PENDING, bounded)
                        .map(leaveRequestMapper::toResponse));
    }

    @Transactional
    public LeaveRequestResponse approveLeave(Long id, CustomUserDetails principal) {
        Long managerId = requireEmployeeId(principal);
        LeaveRequest leaveRequest = leaveRequestRepository.findDetailedByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found with ID: " + id));
        enforceManagerApprovalAccess(leaveRequest, managerId);

        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {
            throw new BusinessRuleException(
                    "Only pending leave requests can be approved. Current status: " + leaveRequest.getStatus());
        }

        int leaveYear = leaveRequest.getStartDate().getYear();
        LeaveBalance balance = leaveBalanceRepository
                .findForUpdate(
                        leaveRequest.getEmployee().getId(),
                        leaveRequest.getLeaveType(),
                        leaveYear)
                .orElseThrow(() -> new BusinessRuleException(
                        "No leave balance found for " + leaveRequest.getLeaveType() + " in " + leaveYear));

        if (balance.getRemainingDays() < leaveRequest.getTotalDays()) {
            throw new BusinessRuleException(
                    "Insufficient remaining leave balance to approve this request");
        }

        Employee reviewer = employeeRepository.findById(managerId)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer profile not found"));

        balance.deductDays(leaveRequest.getTotalDays());
        leaveBalanceRepository.save(balance);

        leaveRequest.setStatus(LeaveStatus.APPROVED);
        leaveRequest.setReviewedBy(reviewer);
        leaveRequest.setReviewedAt(Instant.now());

        return leaveRequestMapper.toResponse(leaveRequestRepository.save(leaveRequest));
    }

    @Transactional
    public LeaveRequestResponse rejectLeave(
            Long id, RejectLeaveRequest request, CustomUserDetails principal) {
        Long managerId = requireEmployeeId(principal);
        LeaveRequest leaveRequest = leaveRequestRepository.findDetailedByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found with ID: " + id));
        enforceManagerApprovalAccess(leaveRequest, managerId);

        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {
            throw new BusinessRuleException(
                    "Only pending leave requests can be rejected. Current status: " + leaveRequest.getStatus());
        }

        Employee reviewer = employeeRepository.findById(managerId)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer profile not found"));

        leaveRequest.setStatus(LeaveStatus.REJECTED);
        leaveRequest.setRejectionReason(request.rejectionReason().trim());
        leaveRequest.setReviewedBy(reviewer);
        leaveRequest.setReviewedAt(Instant.now());

        return leaveRequestMapper.toResponse(leaveRequestRepository.save(leaveRequest));
    }

    private void validateDates(LocalDate startDate, LocalDate endDate) {
        if (startDate.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Start date cannot be in the past");
        }
        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException("End date cannot be before start date");
        }
        if (startDate.getYear() != endDate.getYear()) {
            throw new IllegalArgumentException("Leave request cannot span across multiple calendar years");
        }
    }

    private int calculateDays(LocalDate startDate, LocalDate endDate) {
        return (int) ChronoUnit.DAYS.between(startDate, endDate) + 1;
    }

    private void enforceReadAccess(LeaveRequest leaveRequest, CustomUserDetails principal) {
        if (principal.getRole() == Role.ADMIN) {
            return;
        }
        Long currentEmpId = principal.getEmployeeId();
        Employee owner = leaveRequest.getEmployee();
        if (currentEmpId != null && currentEmpId.equals(owner.getId())) {
            return;
        }
        if (principal.getRole() == Role.MANAGER
                && owner.getManager() != null
                && owner.getManager().getId().equals(currentEmpId)) {
            return;
        }
        throw new UnauthorizedActionException("You are not authorized to view this leave request");
    }

    private void enforceManagerApprovalAccess(LeaveRequest leaveRequest, Long managerId) {
        Employee owner = leaveRequest.getEmployee();
        if (owner.getId().equals(managerId)) {
            throw new UnauthorizedActionException("You cannot approve or reject your own leave request");
        }
        if (owner.getManager() == null || !owner.getManager().getId().equals(managerId)) {
            throw new UnauthorizedActionException("You can only review leave requests for your direct reports");
        }
    }

    private LeaveRequest findDetailedLeave(Long id) {
        return leaveRequestRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found with ID: " + id));
    }

    private Long requireEmployeeId(CustomUserDetails principal) {
        if (principal.getEmployeeId() == null) {
            throw new ResourceNotFoundException("Employee profile not found for current user");
        }
        return principal.getEmployeeId();
    }

    private Pageable clampPageSize(Pageable pageable, Sort defaultSort) {
        int size = Math.min(Math.max(pageable.getPageSize(), 1), MAX_PAGE_SIZE);
        Sort sort = pageable.getSort().isSorted() ? pageable.getSort() : defaultSort;
        return PageRequest.of(pageable.getPageNumber(), size, sort);
    }
}
