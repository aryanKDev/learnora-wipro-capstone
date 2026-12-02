package com.learnora.enrollment.controller;

import com.learnora.enrollment.dto.EnrollRequest;
import com.learnora.enrollment.dto.EnrollmentResponse;
import com.learnora.enrollment.security.AuthenticatedEnrollmentPrincipal;
import com.learnora.enrollment.service.EnrollmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * REST controller exposing Learnora student enrollment endpoints.
 */
@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
            "status", "UP",
            "service", "enrollment-service",
            "port", 8082,
            "enrollmentEndpoints", "ACTIVE",
            "timestamp", Instant.now().toString()
        ));
    }

    @PostMapping
    public ResponseEntity<EnrollmentResponse> enroll(
        @AuthenticationPrincipal AuthenticatedEnrollmentPrincipal principal,
        @Valid @RequestBody EnrollRequest request
    ) {
        EnrollmentResponse created = enrollmentService.enrollStudent(principal.userId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/my")
    public ResponseEntity<List<EnrollmentResponse>> getMyEnrollments(
        @AuthenticationPrincipal AuthenticatedEnrollmentPrincipal principal
    ) {
        return ResponseEntity.ok(enrollmentService.getMyEnrollments(principal.userId()));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<EnrollmentResponse>> getStudentEnrollments(
        @PathVariable Long studentId,
        @AuthenticationPrincipal AuthenticatedEnrollmentPrincipal principal
    ) {
        return ResponseEntity.ok(
            enrollmentService.getStudentEnrollments(studentId, principal.userId())
        );
    }
}
