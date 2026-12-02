package com.learnora.enrollment.security;

import com.learnora.enrollment.testutil.TestJwtTokens;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.security.SignatureException;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtValidationServiceTest {

    private static final String TEST_SECRET = "test-only-placeholder-secret-at-least-32-chars-long";
    private static final String OTHER_SECRET = "different-isolated-test-secret-key-32-plus-bytes";

    @Test
    void rejectsBlankOrShortSecret() {
        assertThatThrownBy(() -> new JwtValidationService(""))
            .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> new JwtValidationService("short"))
            .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void validatesTokenAndExtractsStudentClaims() {
        JwtValidationService service = new JwtValidationService(TEST_SECRET);
        String token = TestJwtTokens.generateValidToken(TEST_SECRET, 21L, "student@learnora.test", "STUDENT");

        Claims claims = service.parseAndValidate(token);

        assertThat(service.extractUserId(claims)).isEqualTo(21L);
        assertThat(service.extractEmail(claims)).isEqualTo("student@learnora.test");
        assertThat(service.extractRole(claims)).isEqualTo("STUDENT");
    }

    @Test
    void rejectsExpiredAndTamperedTokens() {
        JwtValidationService service = new JwtValidationService(TEST_SECRET);
        String expired = TestJwtTokens.generateToken(
            TEST_SECRET,
            21L,
            "student@learnora.test",
            "STUDENT",
            Instant.now().minusSeconds(120),
            Instant.now().minusSeconds(60)
        );
        String wrongSig = TestJwtTokens.generateValidToken(OTHER_SECRET, 21L, "student@learnora.test", "STUDENT");

        assertThatThrownBy(() -> service.parseAndValidate(expired))
            .isInstanceOf(ExpiredJwtException.class);
        assertThatThrownBy(() -> service.parseAndValidate(wrongSig))
            .isInstanceOf(SignatureException.class);
    }
}
