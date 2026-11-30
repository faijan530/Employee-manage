package com.elms.repository;

import com.elms.entity.Employee;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    boolean existsByEmployeeCodeIgnoreCase(String employeeCode);

    @EntityGraph(attributePaths = {"user", "department", "manager"})
    Optional<Employee> findDetailedById(Long id);

    @EntityGraph(attributePaths = {"user", "department", "manager"})
    Optional<Employee> findByUserId(Long userId);

    @EntityGraph(attributePaths = {"user", "department", "manager"})
    @Query("""
            SELECT e FROM Employee e
            WHERE (:active IS NULL OR e.active = :active)
              AND (:departmentId IS NULL OR e.department.id = :departmentId)
            """)
    Page<Employee> findAllFiltered(
            @Param("active") Boolean active,
            @Param("departmentId") Long departmentId,
            Pageable pageable);

    @EntityGraph(attributePaths = {"user", "department", "manager"})
    Page<Employee> findByManagerId(Long managerId, Pageable pageable);
}
