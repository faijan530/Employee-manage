package com.elms.dto.response;

import com.elms.enums.Role;

public record AuthResponse(
        String token,
        String tokenType,
        long expiresInMs,
        Long userId,
        Long employeeId,
        String email,
        Role role
) {
}
