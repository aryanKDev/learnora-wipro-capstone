package com.learnora.course.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.learnora.course.config.SecurityConfig;
import com.learnora.course.dto.CourseRequest;
import com.learnora.course.dto.CourseResponse;
import com.learnora.course.dto.DeleteCourseResponse;
import com.learnora.course.exception.CourseNotFoundException;
import com.learnora.course.exception.GlobalExceptionHandler;
import com.learnora.course.security.JwtAuthenticationFilter;
import com.learnora.course.security.JwtValidationService;
import com.learnora.course.security.RestAccessDeniedHandler;
import com.learnora.course.security.RestAuthenticationEntryPoint;
import com.learnora.course.service.CourseService;
import com.learnora.course.testutil.TestJwtTokens;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CourseController.class)
@Import({
    SecurityConfig.class,
    GlobalExceptionHandler.class,
    JwtAuthenticationFilter.class,
    JwtValidationService.class,
    RestAuthenticationEntryPoint.class,
    RestAccessDeniedHandler.class
})
@ActiveProfiles("test")
class CourseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${learnora.jwt.secret}")
    private String testJwtSecret;

    @MockitoBean
    private CourseService courseService;

    @Test
    void getAllCoursesReturnsOk() throws Exception {
        when(courseService.getAllCourses()).thenReturn(List.of(sampleResponse(101L, "Spring Boot Microservices", "Backend")));

        mockMvc.perform(get("/api/courses"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value(101))
            .andExpect(jsonPath("$[0].title").value("Spring Boot Microservices"));
    }

    @Test
    void getCourseByIdReturnsOkForValidId() throws Exception {
        when(courseService.getCourseById(101L))
            .thenReturn(sampleResponse(101L, "Spring Boot Microservices", "Backend"));

        mockMvc.perform(get("/api/courses/101"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(101))
            .andExpect(jsonPath("$.category").value("Backend"));
    }

    @Test
    void getCourseByIdReturnsNotFoundForInvalidId() throws Exception {
        when(courseService.getCourseById(999L)).thenThrow(new CourseNotFoundException(999L));

        mockMvc.perform(get("/api/courses/999"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.status").value(404))
            .andExpect(jsonPath("$.message").value("Course not found with id: 999"));
    }

    @Test
    void createCourseReturnsCreatedForValidPayload() throws Exception {
        CourseRequest request = validRequest();
        when(courseService.createCourse(any(CourseRequest.class)))
            .thenReturn(sampleResponse(102L, request.getTitle(), request.getCategory()));

        mockMvc.perform(post("/api/courses")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").value(102))
            .andExpect(jsonPath("$.title").value("React & Modern Frontend Engineering"));
    }

    @Test
    void createCourseReturnsBadRequestWithFieldErrorsWhenInvalid() throws Exception {
        CourseRequest invalid = new CourseRequest();
        invalid.setTitle(" ");
        invalid.setCategory("");
        invalid.setDescription("short");
        invalid.setDuration("");
        invalid.setTrainer("");
        invalid.setFee(new BigDecimal("-10.00"));

        mockMvc.perform(post("/api/courses")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalid)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.status").value(400))
            .andExpect(jsonPath("$.fieldErrors").isArray())
            .andExpect(jsonPath("$.fieldErrors.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(2)));
    }

    @Test
    void updateCourseReturnsOkForValidPayload() throws Exception {
        CourseRequest request = validRequest();
        when(courseService.updateCourse(eq(102L), any(CourseRequest.class)))
            .thenReturn(sampleResponse(102L, request.getTitle(), request.getCategory()));

        mockMvc.perform(put("/api/courses/102")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(102));
    }

    @Test
    void deleteCourseReturnsOkConfirmation() throws Exception {
        when(courseService.deleteCourse(102L))
            .thenReturn(new DeleteCourseResponse("Course deleted successfully.", 102L));

        mockMvc.perform(delete("/api/courses/102")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message").value("Course deleted successfully."))
            .andExpect(jsonPath("$.deletedCourseId").value(102));
    }

    @Test
    void searchCoursesByTitleAndCategoryReturnsOk() throws Exception {
        when(courseService.searchCourses("spring", "Backend"))
            .thenReturn(List.of(sampleResponse(101L, "Spring Boot Microservices", "Backend")));

        mockMvc.perform(get("/api/courses/search")
                .param("title", "spring")
                .param("category", "Backend"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value(101))
            .andExpect(jsonPath("$[0].category").value("Backend"));
    }

    private String adminToken() {
        return TestJwtTokens.generateValidToken(testJwtSecret, 99L, "admin@learnora.test", "ADMIN");
    }

    private CourseRequest validRequest() {
        CourseRequest req = new CourseRequest();
        req.setTitle("React & Modern Frontend Engineering");
        req.setCategory("Frontend");
        req.setDescription("Master React components, hooks, routing, and REST API integration.");
        req.setDuration("6 Weeks");
        req.setTrainer("Priya Nair");
        req.setFee(new BigDecimal("3999.00"));
        return req;
    }

    private CourseResponse sampleResponse(Long id, String title, String category) {
        return new CourseResponse(
            id,
            title,
            category,
            "Master practical engineering concepts with hands-on exercises.",
            "6 Weeks",
            "Priya Nair",
            new BigDecimal("3999.00"),
            Instant.parse("2026-12-02T12:00:00Z"),
            Instant.parse("2026-12-02T12:00:00Z")
        );
    }
}
