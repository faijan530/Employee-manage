package com.elms.mapper;

import com.elms.dto.response.EmployeeResponse;
import com.elms.entity.Employee;
import org.springframework.stereotype.Component;

@Component
public class EmployeeMapper {

    public EmployeeResponse toResponse(Employee employee) {
        Employee manager = employee.getManager();
        return new EmployeeResponse(
                employee.getId(),
                employee.getEmployeeCode(),
                employee.getFirstName(),
                employee.getLastName(),
                employee.getUser().getEmail(),
                employee.getPhone(),
                employee.getDesignation(),
                employee.getJoinDate(),
                employee.isActive(),
                employee.getUser().getRole(),
                employee.getDepartment().getId(),
                employee.getDepartment().getName(),
                employee.getDepartment().getCode(),
                manager != null ? manager.getId() : null,
                manager != null ? manager.getFullName() : null,
                employee.getCreatedAt(),
                employee.getUpdatedAt());
    }
}
