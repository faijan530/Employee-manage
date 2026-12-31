package com.elms.controller;

import com.elms.dto.request.CreateLeaveRequest;
import com.elms.dto.request.RejectLeaveRequest;
import com.elms.dto.response.ApiResponse;
import com.elms.dto.response.LeaveRequestResponse;
import com.elms.dto.response.PageResponse;
import com.elms.enums.LeaveStatus;
import com.elms.security.CustomUserDetails;
import com.elms.service.IdempotencyService;
import com.elms.service.LeaveRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/leaves")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Leave Requests", description = "Leave submission, cancellation, and manager approval endpoints")
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;
    private final IdempotencyService idempotencyService;

    public LeaveRequestController(
            LeaveRequestService leaveRequestService,
            IdempotencyService idempotencyService) {
        this.leaveRequestService = leaveRequestService;
        this.idempotencyService = idempotencyService;
    }

    @PostMapping
    @Operation(summary = "Submit a new leave request")
    public ResponseEntity<?> submitLeave(
            @Valid @RequestBody CreateLeaveRequest request,
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey) {
        return idempotencyService.execute(
                idempotencyKey,
                principal.getUserId(),
                "/api/v1/leaves",
                HttpStatus.CREATED,
                () -> ApiResponse.ok("Leave request submitted successfully",
                        leaveRequestService.submitLeave(request, principal)));
    }

    @GetMapping("/me")
    @Operation(summary = "Get current employee's leave request history")
    public ResponseEntity<ApiResponse<PageResponse<LeaveRequestResponse>>> getMyLeaves(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam(required = false) LeaveStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        PageResponse<LeaveRequestResponse> leaves = leaveRequestService.getMyLeaves(principal, status, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Leave requests fetched successfully", leaves));
    }

    @GetMapping("/team/pending")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    @Operation(summary = "List pending leave requests for the manager's or admin's direct reports")
    public ResponseEntity<ApiResponse<PageResponse<LeaveRequestResponse>>> getPendingTeamLeaves(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        PageResponse<LeaveRequestResponse> leaves = leaveRequestService.getPendingTeamLeaves(principal, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Pending team leave requests fetched successfully", leaves));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a leave request by ID")
    public ResponseEntity<ApiResponse<LeaveRequestResponse>> getLeaveById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails principal) {
        LeaveRequestResponse leave = leaveRequestService.getLeaveById(id, principal);
        return ResponseEntity.ok(ApiResponse.ok("Leave request fetched successfully", leave));
    }

    @PatchMapping("/{id}/cancel")
    @Operation(summary = "Cancel a pending leave request")
    public ResponseEntity<ApiResponse<LeaveRequestResponse>> cancelLeave(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails principal) {
        LeaveRequestResponse cancelled = leaveRequestService.cancelLeave(id, principal);
        return ResponseEntity.ok(ApiResponse.ok("Leave request cancelled successfully", cancelled));
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    @Operation(summary = "Approve a pending team leave request")
    public ResponseEntity<ApiResponse<LeaveRequestResponse>> approveLeave(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails principal) {
        LeaveRequestResponse approved = leaveRequestService.approveLeave(id, principal);
        return ResponseEntity.ok(ApiResponse.ok("Leave request approved successfully", approved));
    }

    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    @Operation(summary = "Reject a pending team leave request with a reason")
    public ResponseEntity<ApiResponse<LeaveRequestResponse>> rejectLeave(
            @PathVariable Long id,
            @Valid @RequestBody RejectLeaveRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        LeaveRequestResponse rejected = leaveRequestService.rejectLeave(id, request, principal);
        return ResponseEntity.ok(ApiResponse.ok("Leave request rejected successfully", rejected));
    }
}
