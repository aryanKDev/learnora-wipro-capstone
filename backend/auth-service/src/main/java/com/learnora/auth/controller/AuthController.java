package com.learnora.auth.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

/**
 * Initial Auth Service controller providing a health check.
 * Register, login, and /me endpoints will be added in Phase 3.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
            "status", "UP",
            "service", "auth-service",
            "port", 8080,
            "authEndpoints", "PENDING_PHASE_3",
            "timestamp", Instant.now().toString()
        ));
    }
}
