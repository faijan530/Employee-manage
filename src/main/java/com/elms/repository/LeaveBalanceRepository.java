package com.elms.repository;

import com.elms.entity.LeaveBalance;
import com.elms.enums.LeaveType;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LeaveBalanceRepository extends JpaRepository<LeaveBalance, Long> {

    List<LeaveBalance> findByEmployeeIdAndLeaveYearOrderByLeaveTypeAsc(Long employeeId, int leaveYear);

    Optional<LeaveBalance> findByEmployeeIdAndLeaveTypeAndLeaveYear(
            Long employeeId, LeaveType leaveType, int leaveYear);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT lb FROM LeaveBalance lb
            WHERE lb.employee.id = :employeeId
              AND lb.leaveType = :leaveType
              AND lb.leaveYear = :leaveYear
            """)
    Optional<LeaveBalance> findForUpdate(
            @Param("employeeId") Long employeeId,
            @Param("leaveType") LeaveType leaveType,
            @Param("leaveYear") int leaveYear);
}
