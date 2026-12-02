package com.learnora.enrollment.client;

import com.learnora.enrollment.dto.CourseSummaryDto;
import com.learnora.enrollment.exception.CourseNotFoundException;
import com.learnora.enrollment.exception.CourseServiceUnavailableException;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Synchronous REST client communicating with Course Service (GET /api/courses/{id}).
 */
@Component
public class CourseServiceClient {

    private final RestClient courseRestClient;

    public CourseServiceClient(RestClient courseRestClient) {
        this.courseRestClient = courseRestClient;
    }

    public CourseSummaryDto getCourseById(Long courseId) {
        try {
            CourseSummaryDto course = courseRestClient.get()
                .uri("/api/courses/{id}", courseId)
                .retrieve()
                .body(CourseSummaryDto.class);
            if (course == null || course.id() == null) {
                throw new CourseServiceUnavailableException("Course service returned an invalid response.");
            }
            return course;
        } catch (HttpClientErrorException.NotFound ex) {
            throw new CourseNotFoundException(courseId);
        } catch (RestClientException ex) {
            throw new CourseServiceUnavailableException("Course service is temporarily unavailable.");
        }
    }
}
