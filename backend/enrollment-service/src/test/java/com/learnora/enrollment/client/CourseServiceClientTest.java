package com.learnora.enrollment.client;

import com.learnora.enrollment.dto.CourseSummaryDto;
import com.learnora.enrollment.exception.CourseNotFoundException;
import com.learnora.enrollment.exception.CourseServiceUnavailableException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withResourceNotFound;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class CourseServiceClientTest {

    private MockRestServiceServer server;
    private CourseServiceClient client;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://localhost:8081");
        server = MockRestServiceServer.bindTo(builder).build();
        client = new CourseServiceClient(builder.build());
    }

    @Test
    void returnsCourseSummaryWhenFound() {
        String body = """
            {
              "id": 1,
              "title": "Java & Spring Boot Microservices",
              "category": "Java Development",
              "duration": "8 Weeks",
              "trainer": "Rahul Verma",
              "fee": 4999.00
            }
            """;

        server.expect(requestTo("http://localhost:8081/api/courses/1"))
            .andExpect(method(HttpMethod.GET))
            .andRespond(withSuccess(body, MediaType.APPLICATION_JSON));

        CourseSummaryDto dto = client.getCourseById(1L);

        assertThat(dto.id()).isEqualTo(1L);
        assertThat(dto.title()).isEqualTo("Java & Spring Boot Microservices");
        assertThat(dto.fee()).isEqualByComparingTo(new BigDecimal("4999.00"));
        server.verify();
    }

    @Test
    void maps404ToCourseNotFoundException() {
        server.expect(requestTo("http://localhost:8081/api/courses/999"))
            .andRespond(withResourceNotFound());

        assertThatThrownBy(() -> client.getCourseById(999L))
            .isInstanceOf(CourseNotFoundException.class)
            .hasMessage("Course not found with id: 999");
        server.verify();
    }

    @Test
    void maps5xxToCourseServiceUnavailableException() {
        server.expect(requestTo("http://localhost:8081/api/courses/1"))
            .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));

        assertThatThrownBy(() -> client.getCourseById(1L))
            .isInstanceOf(CourseServiceUnavailableException.class)
            .hasMessage("Course service is temporarily unavailable.");
        server.verify();
    }
}
