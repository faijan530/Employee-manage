package com.elms.controller;

import com.elms.dto.request.LoginRequest;
import com.elms.dto.response.ApiResponse;
import com.elms.dto.response.AuthResponse;
import com.elms.dto.response.EmployeeResponse;
import com.elms.security.CustomUserDetails;
import com.elms.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Login and current authenticated user profile")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user and issue JWT token")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated employee profile")
    public ResponseEntity<ApiResponse<EmployeeResponse>> getCurrentUser(
            @AuthenticationPrincipal CustomUserDetails principal) {
        EmployeeResponse profile = authService.getCurrentUserProfile(principal);
        return ResponseEntity.ok(ApiResponse.ok("Profile fetched successfully", profile));
    }
}
