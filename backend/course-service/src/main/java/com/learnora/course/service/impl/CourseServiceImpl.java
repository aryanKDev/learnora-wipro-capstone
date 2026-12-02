package com.learnora.course.service.impl;

import com.learnora.course.dto.CourseRequest;
import com.learnora.course.dto.CourseResponse;
import com.learnora.course.dto.DeleteCourseResponse;
import com.learnora.course.entity.Course;
import com.learnora.course.exception.CourseNotFoundException;
import com.learnora.course.repository.CourseRepository;
import com.learnora.course.service.CourseService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Default JPA-backed implementation of CourseService.
 */
@Service
@Transactional(readOnly = true)
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;

    public CourseServiceImpl(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Override
    public List<CourseResponse> getAllCourses() {
        return courseRepository.findAllByOrderByIdAsc().stream()
            .map(CourseResponse::fromEntity)
            .toList();
    }

    @Override
    public CourseResponse getCourseById(Long id) {
        Course course = findCourseOrThrow(id);
        return CourseResponse.fromEntity(course);
    }

    @Override
    public List<CourseResponse> searchCourses(String title, String category) {
        String normalizedTitle = normalize(title);
        String normalizedCategory = normalize(category);

        List<Course> matches;
        if (normalizedTitle != null && normalizedCategory != null) {
            matches = courseRepository.findByTitleContainingIgnoreCaseAndCategoryIgnoreCaseOrderByIdAsc(
                normalizedTitle,
                normalizedCategory
            );
        } else if (normalizedTitle != null) {
            matches = courseRepository.findByTitleContainingIgnoreCaseOrderByIdAsc(normalizedTitle);
        } else if (normalizedCategory != null) {
            matches = courseRepository.findByCategoryIgnoreCaseOrderByIdAsc(normalizedCategory);
        } else {
            matches = courseRepository.findAllByOrderByIdAsc();
        }
        return matches.stream().map(CourseResponse::fromEntity).toList();
    }

    @Override
    @Transactional
    public CourseResponse createCourse(CourseRequest request) {
        Course course = new Course();
        applyFields(course, request);
        Course saved = courseRepository.save(course);
        return CourseResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public CourseResponse updateCourse(Long id, CourseRequest request) {
        Course course = findCourseOrThrow(id);
        applyFields(course, request);
        Course updated = courseRepository.save(course);
        return CourseResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public DeleteCourseResponse deleteCourse(Long id) {
        Course course = findCourseOrThrow(id);
        courseRepository.delete(course);
        return new DeleteCourseResponse("Course deleted successfully.", id);
    }

    private Course findCourseOrThrow(Long id) {
        return courseRepository.findById(id).orElseThrow(() -> new CourseNotFoundException(id));
    }

    private void applyFields(Course course, CourseRequest request) {
        course.setTitle(request.getTitle().trim());
        course.setCategory(request.getCategory().trim());
        course.setDescription(request.getDescription().trim());
        course.setDuration(request.getDuration().trim());
        course.setTrainer(request.getTrainer().trim());
        course.setFee(request.getFee());
    }

    private String normalize(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
