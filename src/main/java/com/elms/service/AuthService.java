package com.elms.service;

import com.elms.dto.request.LoginRequest;
import com.elms.dto.response.AuthResponse;
import com.elms.dto.response.EmployeeResponse;
import com.elms.entity.Employee;
import com.elms.exception.ResourceNotFoundException;
import com.elms.mapper.EmployeeMapper;
import com.elms.repository.EmployeeRepository;
import com.elms.security.CustomUserDetails;
import com.elms.security.JwtProperties;
import com.elms.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final JwtProperties jwtProperties;
    private final EmployeeRepository employeeRepository;
    private final EmployeeMapper employeeMapper;

    public AuthService(
            AuthenticationManager authenticationManager,
            JwtTokenProvider jwtTokenProvider,
            JwtProperties jwtProperties,
            EmployeeRepository employeeRepository,
            EmployeeMapper employeeMapper) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.jwtProperties = jwtProperties;
        this.employeeRepository = employeeRepository;
        this.employeeMapper = employeeMapper;
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email().trim().toLowerCase(),
                        request.password()));

        CustomUserDetails principal = (CustomUserDetails) authentication.getPrincipal();
        String token = jwtTokenProvider.generateToken(principal);

        return new AuthResponse(
                token,
                "Bearer",
                jwtProperties.getExpirationMs(),
                principal.getUserId(),
                principal.getEmployeeId(),
                principal.getUsername(),
                principal.getRole());
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getCurrentUserProfile(CustomUserDetails principal) {
        Employee employee = employeeRepository.findByUserId(principal.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee profile not found for user ID: " + principal.getUserId()));
        return employeeMapper.toResponse(employee);
    }
}
