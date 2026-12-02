package com.learnora.course.service;

import com.learnora.course.dto.CourseRequest;
import com.learnora.course.dto.CourseResponse;
import com.learnora.course.dto.DeleteCourseResponse;
import com.learnora.course.entity.Course;
import com.learnora.course.exception.CourseNotFoundException;
import com.learnora.course.repository.CourseRepository;
import com.learnora.course.service.impl.CourseServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourseServiceImplTest {

    @Mock
    private CourseRepository courseRepository;

    @InjectMocks
    private CourseServiceImpl courseService;

    @Test
    void getAllCoursesReturnsMappedList() {
        Course course = buildCourse(1L, "Spring Boot Microservices", "Backend");
        when(courseRepository.findAllByOrderByIdAsc()).thenReturn(List.of(course));

        List<CourseResponse> results = courseService.getAllCourses();

        assertThat(results).hasSize(1);
        assertThat(results.get(0).title()).isEqualTo("Spring Boot Microservices");
    }

    @Test
    void getCourseByIdReturnsCourseWhenPresent() {
        Course course = buildCourse(101L, "React Fundamentals", "Frontend");
        when(courseRepository.findById(101L)).thenReturn(Optional.of(course));

        CourseResponse result = courseService.getCourseById(101L);

        assertThat(result.id()).isEqualTo(101L);
        assertThat(result.category()).isEqualTo("Frontend");
    }

    @Test
    void getCourseByIdThrowsWhenMissing() {
        when(courseRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> courseService.getCourseById(999L))
            .isInstanceOf(CourseNotFoundException.class)
            .hasMessageContaining("999");
    }

    @Test
    void createCoursePersistsTrimmedFields() {
        CourseRequest request = buildRequest("  Spring Boot  ", " Backend ", new BigDecimal("4999.00"));
        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> {
            Course saved = invocation.getArgument(0);
            saved.setId(10L);
            saved.setCreatedAt(Instant.now());
            saved.setUpdatedAt(Instant.now());
            return saved;
        });

        CourseResponse response = courseService.createCourse(request);

        assertThat(response.id()).isEqualTo(10L);
        assertThat(response.title()).isEqualTo("Spring Boot");
        assertThat(response.category()).isEqualTo("Backend");
    }

    @Test
    void updateCourseModifiesExistingRecord() {
        Course existing = buildCourse(5L, "Old Title", "Backend");
        CourseRequest update = buildRequest("New Title", "Cloud", new BigDecimal("5499.00"));
        when(courseRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CourseResponse updated = courseService.updateCourse(5L, update);

        assertThat(updated.title()).isEqualTo("New Title");
        assertThat(updated.category()).isEqualTo("Cloud");
        assertThat(updated.fee()).isEqualByComparingTo("5499.00");
    }

    @Test
    void deleteCourseRemovesExistingRecord() {
        Course existing = buildCourse(7L, "SQL Basics", "Database");
        when(courseRepository.findById(7L)).thenReturn(Optional.of(existing));

        DeleteCourseResponse response = courseService.deleteCourse(7L);

        verify(courseRepository).delete(existing);
        assertThat(response.deletedCourseId()).isEqualTo(7L);
    }

    @Test
    void searchCoursesDispatchesTitleCategoryAndCombinedQueries() {
        Course backend = buildCourse(1L, "Spring Boot", "Backend");
        when(courseRepository.findByTitleContainingIgnoreCaseOrderByIdAsc("spring"))
            .thenReturn(List.of(backend));
        when(courseRepository.findByCategoryIgnoreCaseOrderByIdAsc("Backend"))
            .thenReturn(List.of(backend));
        when(courseRepository.findByTitleContainingIgnoreCaseAndCategoryIgnoreCaseOrderByIdAsc("spring", "Backend"))
            .thenReturn(List.of(backend));

        assertThat(courseService.searchCourses(" spring ", "  ")).hasSize(1);
        assertThat(courseService.searchCourses(null, "Backend")).hasSize(1);
        assertThat(courseService.searchCourses("spring", "Backend")).hasSize(1);
    }

    private Course buildCourse(Long id, String title, String category) {
        Course course = new Course();
        course.setId(id);
        course.setTitle(title);
        course.setCategory(category);
        course.setDescription("Comprehensive training curriculum covering real-world implementation.");
        course.setDuration("6 Weeks");
        course.setTrainer("Learnora Instructor");
        course.setFee(new BigDecimal("3999.00"));
        course.setCreatedAt(Instant.now());
        course.setUpdatedAt(Instant.now());
        return course;
    }

    private CourseRequest buildRequest(String title, String category, BigDecimal fee) {
        CourseRequest req = new CourseRequest();
        req.setTitle(title);
        req.setCategory(category);
        req.setDescription("Detailed syllabus with hands-on projects and exercises.");
        req.setDuration("8 Weeks");
        req.setTrainer("Rahul Verma");
        req.setFee(fee);
        return req;
    }
}
