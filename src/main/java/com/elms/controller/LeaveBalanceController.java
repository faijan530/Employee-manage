package com.elms.controller;

import com.elms.dto.response.ApiResponse;
import com.elms.dto.response.LeaveBalanceResponse;
import com.elms.security.CustomUserDetails;
import com.elms.service.LeaveBalanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/leave-balances")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Leave Balances", description = "Annual leave balance lookup endpoints")
public class LeaveBalanceController {

    private final LeaveBalanceService leaveBalanceService;

    public LeaveBalanceController(LeaveBalanceService leaveBalanceService) {
        this.leaveBalanceService = leaveBalanceService;
    }

    @GetMapping("/me")
    @Operation(summary = "Get current employee's leave balances for a year")
    public ResponseEntity<ApiResponse<List<LeaveBalanceResponse>>> getMyBalances(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam(required = false) Integer year) {
        List<LeaveBalanceResponse> balances = leaveBalanceService.getMyBalances(principal, year);
        return ResponseEntity.ok(ApiResponse.ok("Leave balances fetched successfully", balances));
    }

    @GetMapping("/employee/{employeeId}")
    @Operation(summary = "Get leave balances for a specific employee")
    public ResponseEntity<ApiResponse<List<LeaveBalanceResponse>>> getEmployeeBalances(
            @PathVariable Long employeeId,
            @RequestParam(required = false) Integer year,
            @AuthenticationPrincipal CustomUserDetails principal) {
        List<LeaveBalanceResponse> balances = leaveBalanceService.getEmployeeBalances(employeeId, year, principal);
        return ResponseEntity.ok(ApiResponse.ok("Leave balances fetched successfully", balances));
    }
}
