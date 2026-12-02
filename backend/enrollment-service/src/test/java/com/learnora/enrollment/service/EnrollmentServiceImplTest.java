package com.learnora.enrollment.service;

import com.learnora.enrollment.client.CourseServiceClient;
import com.learnora.enrollment.dto.CourseSummaryDto;
import com.learnora.enrollment.dto.EnrollRequest;
import com.learnora.enrollment.dto.EnrollmentResponse;
import com.learnora.enrollment.entity.Enrollment;
import com.learnora.enrollment.entity.EnrollmentStatus;
import com.learnora.enrollment.exception.CourseNotFoundException;
import com.learnora.enrollment.exception.CourseServiceUnavailableException;
import com.learnora.enrollment.exception.DuplicateEnrollmentException;
import com.learnora.enrollment.repository.EnrollmentRepository;
import com.learnora.enrollment.service.impl.EnrollmentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

import java.math.BigDecimal;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EnrollmentServiceImplTest {

    @Mock
    private EnrollmentRepository enrollmentRepository;

    @Mock
    private CourseServiceClient courseServiceClient;

    private EnrollmentServiceImpl enrollmentService;

    @BeforeEach
    void setUp() {
        enrollmentService = new EnrollmentServiceImpl(enrollmentRepository, courseServiceClient);
    }

    @Test
    void validatesCourseViaRestBeforeCheckingAndPersistingEnrollment() {
        EnrollRequest request = new EnrollRequest();
        request.setCourseId(1L);

        when(courseServiceClient.getCourseById(1L))
            .thenReturn(new CourseSummaryDto(1L, "Spring Boot", "Backend", "8 Weeks", "Rahul", BigDecimal.TEN));
        when(enrollmentRepository.existsByStudentIdAndCourseId(10L, 1L)).thenReturn(false);
        when(enrollmentRepository.saveAndFlush(any(Enrollment.class))).thenAnswer(inv -> {
            Enrollment e = inv.getArgument(0);
            e.setId(500L);
            e.setEnrollmentDate(Instant.now());
            return e;
        });

        EnrollmentResponse response = enrollmentService.enrollStudent(10L, request);

        InOrder order = inOrder(courseServiceClient, enrollmentRepository);
        order.verify(courseServiceClient).getCourseById(1L);
        order.verify(enrollmentRepository).existsByStudentIdAndCourseId(10L, 1L);
        order.verify(enrollmentRepository).saveAndFlush(any(Enrollment.class));

        assertThat(response.id()).isEqualTo(500L);
        assertThat(response.studentId()).isEqualTo(10L);
        assertThat(response.courseId()).isEqualTo(1L);
        assertThat(response.courseTitle()).isEqualTo("Spring Boot");
        assertThat(response.status()).isEqualTo(EnrollmentStatus.ENROLLED);
    }

    @Test
    void neverPersistsWhenCourseDoesNotExistOrServiceUnavailable() {
        EnrollRequest missingReq = new EnrollRequest();
        missingReq.setCourseId(999L);
        when(courseServiceClient.getCourseById(999L)).thenThrow(new CourseNotFoundException(999L));

        assertThatThrownBy(() -> enrollmentService.enrollStudent(10L, missingReq))
            .isInstanceOf(CourseNotFoundException.class);
        verify(enrollmentRepository, never()).saveAndFlush(any());

        EnrollRequest downReq = new EnrollRequest();
        downReq.setCourseId(1L);
        when(courseServiceClient.getCourseById(1L))
            .thenThrow(new CourseServiceUnavailableException("Course service is temporarily unavailable."));

        assertThatThrownBy(() -> enrollmentService.enrollStudent(10L, downReq))
            .isInstanceOf(CourseServiceUnavailableException.class);
        verify(enrollmentRepository, never()).saveAndFlush(any());
    }

    @Test
    void mapsDataIntegrityViolationToDuplicateEnrollmentException() {
        EnrollRequest request = new EnrollRequest();
        request.setCourseId(1L);

        when(courseServiceClient.getCourseById(1L))
            .thenReturn(new CourseSummaryDto(1L, "Spring Boot", "Backend", "8 Weeks", "Rahul", BigDecimal.TEN));
        when(enrollmentRepository.existsByStudentIdAndCourseId(10L, 1L)).thenReturn(false);
        when(enrollmentRepository.saveAndFlush(any(Enrollment.class)))
            .thenThrow(new DataIntegrityViolationException("uk_enrollments_student_course"));

        assertThatThrownBy(() -> enrollmentService.enrollStudent(10L, request))
            .isInstanceOf(DuplicateEnrollmentException.class)
            .hasMessage("Student is already enrolled in this course.");
    }
}
