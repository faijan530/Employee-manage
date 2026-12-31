package com.elms.controller;

import com.elms.dto.request.AssignManagerRequest;
import com.elms.dto.request.CreateEmployeeRequest;
import com.elms.dto.request.UpdateEmployeeRequest;
import com.elms.dto.response.ApiResponse;
import com.elms.dto.response.EmployeeResponse;
import com.elms.dto.response.PageResponse;
import com.elms.security.CustomUserDetails;
import com.elms.service.EmployeeService;
import com.elms.service.IdempotencyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.Set;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/employees")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Employees", description = "Employee directory and lifecycle management")
public class EmployeeController {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id", "employeeCode", "firstName", "lastName",
            "designation", "joinDate", "active", "createdAt", "updatedAt");

    private final EmployeeService employeeService;
    private final IdempotencyService idempotencyService;

    public EmployeeController(EmployeeService employeeService, IdempotencyService idempotencyService) {
        this.employeeService = employeeService;
        this.idempotencyService = idempotencyService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new employee with initial leave balances")
    public ResponseEntity<?> createEmployee(
            @Valid @RequestBody CreateEmployeeRequest request,
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey) {
        return idempotencyService.execute(
                idempotencyKey,
                principal.getUserId(),
                "/api/v1/employees",
                HttpStatus.CREATED,
                () -> ApiResponse.ok("Employee created successfully", employeeService.createEmployee(request)));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List employees with optional filtering and pagination")
    public ResponseEntity<ApiResponse<PageResponse<EmployeeResponse>>> getAllEmployees(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String search) {
        String normalizedSortBy = sortBy.trim();
        if (!ALLOWED_SORT_FIELDS.contains(normalizedSortBy)) {
            throw new IllegalArgumentException(
                    "Invalid sortBy field '" + sortBy + "'. Allowed fields: " + ALLOWED_SORT_FIELDS);
        }
        String normalizedSortDir = sortDir.trim().toLowerCase();
        if (!normalizedSortDir.equals("asc") && !normalizedSortDir.equals("desc")) {
            throw new IllegalArgumentException(
                    "Invalid sortDir value '" + sortDir + "'. Allowed values: asc, desc");
        }
        Sort.Direction direction = normalizedSortDir.equals("desc")
                ? Sort.Direction.DESC
                : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, normalizedSortBy));
        PageResponse<EmployeeResponse> employees =
                employeeService.getAllEmployees(active, departmentId, search, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Employees fetched successfully", employees));
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated employee profile")
    public ResponseEntity<ApiResponse<EmployeeResponse>> getMyProfile(
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(
                ApiResponse.ok("Profile fetched successfully", employeeService.getMyProfile(principal)));
    }

    @GetMapping("/team")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "List employees directly assigned to the current manager")
    public ResponseEntity<ApiResponse<PageResponse<EmployeeResponse>>> getTeamEmployees(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "id"));
        PageResponse<EmployeeResponse> team = employeeService.getTeamEmployees(principal, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Team employees fetched successfully", team));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get employee details by ID")
    public ResponseEntity<ApiResponse<EmployeeResponse>> getEmployeeById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(
                ApiResponse.ok("Employee fetched successfully", employeeService.getEmployeeById(id, principal)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update employee details")
    public ResponseEntity<ApiResponse<EmployeeResponse>> updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody UpdateEmployeeRequest request) {
        return ResponseEntity.ok(
                ApiResponse.ok("Employee updated successfully", employeeService.updateEmployee(id, request)));
    }

    @PatchMapping("/{id}/manager")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Assign or change an employee's manager")
    public ResponseEntity<ApiResponse<EmployeeResponse>> assignManager(
            @PathVariable Long id,
            @Valid @RequestBody AssignManagerRequest request) {
        return ResponseEntity.ok(
                ApiResponse.ok("Manager assigned successfully", employeeService.assignManager(id, request)));
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Deactivate an employee account")
    public ResponseEntity<ApiResponse<EmployeeResponse>> deactivateEmployee(@PathVariable Long id) {
        return ResponseEntity.ok(
                ApiResponse.ok("Employee deactivated successfully", employeeService.deactivateEmployee(id)));
    }
}
