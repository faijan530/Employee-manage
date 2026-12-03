package com.elms.mapper;

import com.elms.dto.response.LeaveBalanceResponse;
import com.elms.entity.LeaveBalance;
import org.springframework.stereotype.Component;

@Component
public class LeaveBalanceMapper {

    public LeaveBalanceResponse toResponse(LeaveBalance balance) {
        return new LeaveBalanceResponse(
                balance.getId(),
                balance.getEmployee().getId(),
                balance.getLeaveType(),
                balance.getLeaveYear(),
                balance.getTotalDays(),
                balance.getUsedDays(),
                balance.getRemainingDays());
    }
}
