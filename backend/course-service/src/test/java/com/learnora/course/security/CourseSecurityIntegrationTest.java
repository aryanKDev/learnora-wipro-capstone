package com.learnora.course.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.learnora.course.dto.CourseRequest;
import com.learnora.course.entity.Course;
import com.learnora.course.repository.CourseRepository;
import com.learnora.course.testutil.TestJwtTokens;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class CourseSecurityIntegrationTest {

    private static final String WRONG_SECRET = "other-isolated-test-signing-key-at-least-32-bytes";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CourseRepository courseRepository;

    @Value("${learnora.jwt.secret}")
    private String testJwtSecret;

    private Course existingCourse;

    @BeforeEach
    void setUp() {
        courseRepository.deleteAll();
        Course course = new Course();
        course.setTitle("Spring Boot Microservices");
        course.setCategory("Backend");
        course.setDescription("Build production REST microservices with Spring Boot and MySQL.");
        course.setDuration("8 Weeks");
        course.setTrainer("Rahul Verma");
        course.setFee(new BigDecimal("4999.00"));
        existingCourse = courseRepository.save(course);
    }

    @Test
    void publicReadAndSearchEndpointsRemainAccessibleWithoutJwt() throws Exception {
        mockMvc.perform(get("/api/courses/health"))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/courses"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value(existingCourse.getId()));

        mockMvc.perform(get("/api/courses/" + existingCourse.getId()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("Spring Boot Microservices"));

        mockMvc.perform(get("/api/courses/search").param("title", "spring").param("category", "Backend"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value(existingCourse.getId()));
    }

    @Test
    void createCourseWithoutTokenOrSpoofedHeaderReturns401() throws Exception {
        mockMvc.perform(post("/api/courses")
                .header("X-User-Role", "ADMIN")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validCourseRequest())))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void createCourseWithInvalidOrTamperedJwtReturns401() throws Exception {
        mockMvc.perform(post("/api/courses")
                .header(HttpHeaders.AUTHORIZATION, "Bearer malformed.jwt.value")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validCourseRequest())))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));

        String wrongKeyToken = TestJwtTokens.generateValidToken(WRONG_SECRET, 10L, "admin@learnora.test", "ADMIN");
        mockMvc.perform(post("/api/courses")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + wrongKeyToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validCourseRequest())))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void createCourseWithExpiredJwtReturns401() throws Exception {
        String expiredAdminToken = TestJwtTokens.generateToken(
            testJwtSecret,
            10L,
            "admin@learnora.test",
            "ADMIN",
            Instant.now().minusSeconds(120),
            Instant.now().minusSeconds(60)
        );

        mockMvc.perform(post("/api/courses")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + expiredAdminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validCourseRequest())))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void writeEndpointsRejectStudentJwtWith403Forbidden() throws Exception {
        String studentToken = TestJwtTokens.generateValidToken(testJwtSecret, 2L, "student@learnora.test", "STUDENT");
        String body = objectMapper.writeValueAsString(validCourseRequest());

        mockMvc.perform(post("/api/courses")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + studentToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.status").value(403));

        mockMvc.perform(put("/api/courses/" + existingCourse.getId())
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + studentToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.status").value(403));

        mockMvc.perform(delete("/api/courses/" + existingCourse.getId())
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + studentToken))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void adminJwtAuthorizesCreateUpdateAndDeleteLifecycle() throws Exception {
        String adminToken = TestJwtTokens.generateValidToken(testJwtSecret, 1L, "admin@learnora.test", "ADMIN");
        CourseRequest createReq = validCourseRequest();

        MvcResult createResult = mockMvc.perform(post("/api/courses")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(createReq)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.title").value("Cloud Security Fundamentals"))
            .andReturn();

        JsonNode createdJson = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long createdId = createdJson.get("id").asLong();

        CourseRequest updateReq = validCourseRequest();
        updateReq.setTitle("Cloud Security Fundamentals (Updated)");
        updateReq.setFee(new BigDecimal("4799.00"));

        mockMvc.perform(put("/api/courses/" + createdId)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateReq)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("Cloud Security Fundamentals (Updated)"))
            .andExpect(jsonPath("$.fee").value(4799.00));

        mockMvc.perform(delete("/api/courses/" + createdId)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.deletedCourseId").value(createdId));

        mockMvc.perform(get("/api/courses/" + createdId))
            .andExpect(status().isNotFound());
    }

    private CourseRequest validCourseRequest() {
        CourseRequest req = new CourseRequest();
        req.setTitle("Cloud Security Fundamentals");
        req.setCategory("Cybersecurity");
        req.setDescription("Understand API security, JWT validation, and secure backend engineering.");
        req.setDuration("6 Weeks");
        req.setTrainer("Meera Iyer");
        req.setFee(new BigDecimal("4499.00"));
        return req;
    }
}
