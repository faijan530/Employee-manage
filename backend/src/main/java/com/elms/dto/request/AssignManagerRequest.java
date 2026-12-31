package com.elms.dto.request;

import jakarta.validation.constraints.NotNull;

public record AssignManagerRequest(
        @NotNull(message = "Manager ID is required")
        Long managerId
) {
}
