package com.elms.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.elms.dto.request.LoginRequest;
import com.elms.dto.response.AuthResponse;
import com.elms.enums.Role;
import com.elms.mapper.EmployeeMapper;
import com.elms.repository.EmployeeRepository;
import com.elms.security.CustomUserDetails;
import com.elms.security.JwtProperties;
import com.elms.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private JwtTokenProvider jwtTokenProvider;
    @Mock
    private JwtProperties jwtProperties;
    @Mock
    private EmployeeRepository employeeRepository;
    @Mock
    private EmployeeMapper employeeMapper;

    @InjectMocks
    private AuthService authService;

    @Test
    void loginReturnsBearerTokenForValidCredentials() {
        CustomUserDetails principal = new CustomUserDetails(
                10L, 20L, "alice@elms.com", "hashed", Role.EMPLOYEE, true);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(jwtTokenProvider.generateToken(principal)).thenReturn("signed-jwt");
        when(jwtProperties.getExpirationMs()).thenReturn(3600000L);

        AuthResponse response = authService.login(new LoginRequest("  ALICE@elms.com ", "secret123"));

        assertThat(response.token()).isEqualTo("signed-jwt");
        assertThat(response.tokenType()).isEqualTo("Bearer");
        assertThat(response.email()).isEqualTo("alice@elms.com");
        assertThat(response.userId()).isEqualTo(10L);
        assertThat(response.employeeId()).isEqualTo(20L);
        assertThat(response.role()).isEqualTo(Role.EMPLOYEE);
    }

    @Test
    void loginPropagatesBadCredentials() {
        when(authenticationManager.authenticate(any()))
                .thenThrow(new BadCredentialsException("Invalid credentials"));

        assertThatThrownBy(() -> authService.login(new LoginRequest("alice@elms.com", "wrong")))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void loginPropagatesDisabledAccount() {
        when(authenticationManager.authenticate(any()))
                .thenThrow(new DisabledException("Account disabled"));

        assertThatThrownBy(() -> authService.login(new LoginRequest("disabled@elms.com", "secret")))
                .isInstanceOf(DisabledException.class);
    }
}
