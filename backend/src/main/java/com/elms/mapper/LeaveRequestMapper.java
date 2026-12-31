package com.elms.mapper;

import com.elms.dto.response.LeaveRequestResponse;
import com.elms.entity.Employee;
import com.elms.entity.LeaveRequest;
import org.springframework.stereotype.Component;

@Component
public class LeaveRequestMapper {

    public LeaveRequestResponse toResponse(LeaveRequest leaveRequest) {
        Employee employee = leaveRequest.getEmployee();
        Employee reviewer = leaveRequest.getReviewedBy();
        return new LeaveRequestResponse(
                leaveRequest.getId(),
                employee.getId(),
                employee.getEmployeeCode(),
                employee.getFullName(),
                employee.getDepartment().getName(),
                leaveRequest.getLeaveType(),
                leaveRequest.getStartDate(),
                leaveRequest.getEndDate(),
                leaveRequest.getTotalDays(),
                leaveRequest.getReason(),
                leaveRequest.getStatus(),
                reviewer != null ? reviewer.getId() : null,
                reviewer != null ? reviewer.getFullName() : null,
                leaveRequest.getReviewedAt(),
                leaveRequest.getRejectionReason(),
                leaveRequest.getCreatedAt(),
                leaveRequest.getUpdatedAt());
    }
}
