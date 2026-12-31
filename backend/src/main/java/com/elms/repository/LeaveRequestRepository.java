package com.elms.repository;

import com.elms.entity.LeaveRequest;
import com.elms.enums.LeaveStatus;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.Collection;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    @EntityGraph(attributePaths = {"employee", "employee.department", "employee.manager", "reviewedBy"})
    Optional<LeaveRequest> findDetailedById(Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @EntityGraph(attributePaths = {"employee", "employee.department", "employee.manager", "reviewedBy"})
    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.id = :id")
    Optional<LeaveRequest> findDetailedByIdForUpdate(@Param("id") Long id);

    @Query("""
            SELECT COUNT(lr) > 0 FROM LeaveRequest lr
            WHERE lr.employee.id = :employeeId
              AND lr.status IN :statuses
              AND lr.startDate <= :endDate
              AND lr.endDate >= :startDate
            """)
    boolean existsOverlappingLeave(
            @Param("employeeId") Long employeeId,
            @Param("statuses") Collection<LeaveStatus> statuses,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @EntityGraph(attributePaths = {"employee", "employee.department", "reviewedBy"})
    @Query("""
            SELECT lr FROM LeaveRequest lr
            WHERE lr.employee.id = :employeeId
              AND (:status IS NULL OR lr.status = :status)
            """)
    Page<LeaveRequest> findByEmployeeIdAndOptionalStatus(
            @Param("employeeId") Long employeeId,
            @Param("status") LeaveStatus status,
            Pageable pageable);

    @EntityGraph(attributePaths = {"employee", "employee.department", "reviewedBy"})
    @Query("""
            SELECT lr FROM LeaveRequest lr
            WHERE lr.employee.manager.id = :managerId
              AND lr.status = :status
            """)
    Page<LeaveRequest> findByManagerIdAndStatus(
            @Param("managerId") Long managerId,
            @Param("status") LeaveStatus status,
            Pageable pageable);
}
