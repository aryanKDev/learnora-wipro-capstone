package com.learnora.enrollment.repository;

import com.learnora.enrollment.entity.Enrollment;
import com.learnora.enrollment.entity.EnrollmentStatus;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest
@ActiveProfiles("test")
class EnrollmentRepositoryTest {

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Test
    void uniqueDatabaseConstraintPreventsDuplicateStudentCoursePair() {
        Enrollment first = new Enrollment();
        first.setStudentId(101L);
        first.setCourseId(1L);
        first.setStatus(EnrollmentStatus.ENROLLED);
        Enrollment saved = enrollmentRepository.saveAndFlush(first);

        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getEnrollmentDate()).isNotNull();

        Enrollment duplicate = new Enrollment();
        duplicate.setStudentId(101L);
        duplicate.setCourseId(1L);
        duplicate.setStatus(EnrollmentStatus.ENROLLED);

        assertThatThrownBy(() -> enrollmentRepository.saveAndFlush(duplicate))
            .isInstanceOf(DataIntegrityViolationException.class);
    }
}
