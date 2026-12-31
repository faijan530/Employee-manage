package com.elms.security;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class JwtPropertiesTest {

    @Test
    void validatePassesForStrongSecret() {
        JwtProperties properties = new JwtProperties();
        properties.setSecret("this-is-a-strong-secret-key-at-least-32-chars");
        properties.setExpirationMs(3600000L);

        assertThatCode(properties::validate).doesNotThrowAnyException();
    }

    @Test
    void validateFailsWhenSecretIsBlank() {
        JwtProperties properties = new JwtProperties();
        properties.setSecret("   ");

        assertThatThrownBy(properties::validate)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("JWT_SECRET");
    }

    @Test
    void validateFailsWhenSecretIsTooShort() {
        JwtProperties properties = new JwtProperties();
        properties.setSecret("too-short-secret");

        assertThatThrownBy(properties::validate)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("32");
    }
}
