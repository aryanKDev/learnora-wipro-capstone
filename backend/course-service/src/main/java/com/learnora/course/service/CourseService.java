package com.learnora.course.service;

import com.learnora.course.dto.CourseRequest;
import com.learnora.course.dto.CourseResponse;
import com.learnora.course.dto.DeleteCourseResponse;

import java.util.List;

/**
 * Business contract for Learnora course catalog management and search.
 */
public interface CourseService {

    List<CourseResponse> getAllCourses();

    CourseResponse getCourseById(Long id);

    List<CourseResponse> searchCourses(String title, String category);

    CourseResponse createCourse(CourseRequest request);

    CourseResponse updateCourse(Long id, CourseRequest request);

    DeleteCourseResponse deleteCourse(Long id);
}
