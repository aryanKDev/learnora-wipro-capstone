package com.learnora.enrollment.service.impl;

import com.learnora.enrollment.client.CourseServiceClient;
import com.learnora.enrollment.dto.CourseSummaryDto;
import com.learnora.enrollment.dto.EnrollRequest;
import com.learnora.enrollment.dto.EnrollmentResponse;
import com.learnora.enrollment.entity.Enrollment;
import com.learnora.enrollment.entity.EnrollmentStatus;
import com.learnora.enrollment.exception.DuplicateEnrollmentException;
import com.learnora.enrollment.repository.EnrollmentRepository;
import com.learnora.enrollment.service.EnrollmentService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Default JPA-backed EnrollmentService with REST course verification and duplicate protection.
 */
@Service
public class EnrollmentServiceImpl implements EnrollmentService {

    private static final String DUPLICATE_MESSAGE = "Student is already enrolled in this course.";

    private final EnrollmentRepository enrollmentRepository;
    private final CourseServiceClient courseServiceClient;

    public EnrollmentServiceImpl(
        EnrollmentRepository enrollmentRepository,
        CourseServiceClient courseServiceClient
    ) {
        this.enrollmentRepository = enrollmentRepository;
        this.courseServiceClient = courseServiceClient;
    }

    @Override
    @Transactional
    public EnrollmentResponse enrollStudent(Long authenticatedStudentId, EnrollRequest request) {
        Long courseId = request.getCourseId();

        // Always verify course existence via Course Service before checking or persisting enrollment.
        CourseSummaryDto course = courseServiceClient.getCourseById(courseId);

        if (enrollmentRepository.existsByStudentIdAndCourseId(authenticatedStudentId, courseId)) {
            throw new DuplicateEnrollmentException(DUPLICATE_MESSAGE);
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudentId(authenticatedStudentId);
        enrollment.setCourseId(courseId);
        enrollment.setStatus(EnrollmentStatus.ENROLLED);

        try {
            Enrollment saved = enrollmentRepository.saveAndFlush(enrollment);
            return EnrollmentResponse.fromEntityWithCourseTitle(saved, course.title());
        } catch (DataIntegrityViolationException ex) {
            throw new DuplicateEnrollmentException(DUPLICATE_MESSAGE);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getMyEnrollments(Long authenticatedStudentId) {
        return enrollmentRepository.findByStudentIdOrderByEnrollmentDateDesc(authenticatedStudentId)
            .stream()
            .map(EnrollmentResponse::fromEntity)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getStudentEnrollments(
        Long requestedStudentId,
        Long authenticatedStudentId
    ) {
        if (!requestedStudentId.equals(authenticatedStudentId)) {
            throw new AccessDeniedException("You are not authorized to view another student's enrollments.");
        }
        return getMyEnrollments(authenticatedStudentId);
    }
}
