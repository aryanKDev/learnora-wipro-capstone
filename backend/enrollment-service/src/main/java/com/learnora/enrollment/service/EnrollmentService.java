package com.learnora.enrollment.service;

import com.learnora.enrollment.dto.EnrollRequest;
import com.learnora.enrollment.dto.EnrollmentResponse;

import java.util.List;

/**
 * Service contract for course enrollment creation and student enrollment queries.
 */
public interface EnrollmentService {

    EnrollmentResponse enrollStudent(Long authenticatedStudentId, EnrollRequest request);

    List<EnrollmentResponse> getMyEnrollments(Long authenticatedStudentId);

    List<EnrollmentResponse> getStudentEnrollments(Long requestedStudentId, Long authenticatedStudentId);
}
