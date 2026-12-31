package com.elms.dto.response;

import com.elms.enums.LeaveType;

public record LeaveBalanceResponse(
        Long id,
        Long employeeId,
        LeaveType leaveType,
        int leaveYear,
        int totalDays,
        int usedDays,
        int remainingDays
) {
}
