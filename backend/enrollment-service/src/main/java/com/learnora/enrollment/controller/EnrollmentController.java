package com.learnora.enrollment.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

/**
 * Initial Enrollment Service controller providing a health check.
 * Enrollment endpoints and Course Service REST verification will be implemented in Phase 5.
 */
@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
            "status", "UP",
            "service", "enrollment-service",
            "port", 8082,
            "enrollmentEndpoints", "PENDING_PHASE_5",
            "timestamp", Instant.now().toString()
        ));
    }
}
