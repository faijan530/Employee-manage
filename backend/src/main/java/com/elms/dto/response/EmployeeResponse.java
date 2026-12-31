package com.elms.dto.response;

import com.elms.enums.Role;
import java.time.Instant;
import java.time.LocalDate;

public record EmployeeResponse(
        Long id,
        String employeeCode,
        String firstName,
        String lastName,
        String email,
        String phone,
        String designation,
        LocalDate joinDate,
        boolean active,
        Role role,
        Long departmentId,
        String departmentName,
        String departmentCode,
        Long managerId,
        String managerName,
        Instant createdAt,
        Instant updatedAt
) {
}
