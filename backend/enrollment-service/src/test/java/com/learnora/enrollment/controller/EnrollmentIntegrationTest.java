package com.learnora.enrollment.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.learnora.enrollment.client.CourseServiceClient;
import com.learnora.enrollment.dto.CourseSummaryDto;
import com.learnora.enrollment.dto.EnrollRequest;
import com.learnora.enrollment.entity.Enrollment;
import com.learnora.enrollment.entity.EnrollmentStatus;
import com.learnora.enrollment.exception.CourseNotFoundException;
import com.learnora.enrollment.exception.CourseServiceUnavailableException;
import com.learnora.enrollment.repository.EnrollmentRepository;
import com.learnora.enrollment.testutil.TestJwtTokens;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class EnrollmentIntegrationTest {

    private static final String OTHER_SECRET = "different-isolated-test-signing-key-32-plus-bytes";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @MockitoBean
    private CourseServiceClient courseServiceClient;

    @Value("${learnora.jwt.secret}")
    private String testJwtSecret;

    @BeforeEach
    void cleanDb() {
        enrollmentRepository.deleteAll();
    }

    @Test
    void healthEndpointIsPublicAndReturns200() throws Exception {
        mockMvc.perform(get("/api/enrollments/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("UP"))
            .andExpect(jsonPath("$.port").value(8082))
            .andExpect(jsonPath("$.enrollmentEndpoints").value("ACTIVE"));
    }

    @Test
    void rejectsMissingInvalidAndExpiredJwtWith401() throws Exception {
        String body = objectMapper.writeValueAsString(validRequest(1L));

        mockMvc.perform(post("/api/enrollments")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));

        mockMvc.perform(post("/api/enrollments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer malformed.jwt.token")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));

        String wrongKeyToken = TestJwtTokens.generateValidToken(OTHER_SECRET, 1L, "s@learnora.test", "STUDENT");
        mockMvc.perform(post("/api/enrollments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + wrongKeyToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isUnauthorized());

        String expiredToken = TestJwtTokens.generateToken(
            testJwtSecret,
            1L,
            "s@learnora.test",
            "STUDENT",
            Instant.now().minusSeconds(120),
            Instant.now().minusSeconds(60)
        );
        mockMvc.perform(post("/api/enrollments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + expiredToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isUnauthorized());

        verifyNoInteractions(courseServiceClient);
    }

    @Test
    void studentCanEnrollAndStudentIdentityComesFromJwtNotBody() throws Exception {
        when(courseServiceClient.getCourseById(1L))
            .thenReturn(new CourseSummaryDto(1L, "Java & Spring Boot Microservices", "Java Development", "8 Weeks", "Rahul Verma", new BigDecimal("4999.00")));

        String studentToken = TestJwtTokens.generateValidToken(testJwtSecret, 12L, "student12@learnora.test", "STUDENT");
        // Attempt to supply a different studentId in the JSON body; server must ignore it.
        String payloadWithSpoofedStudentId = """
            {
              "courseId": 1,
              "studentId": 999
            }
            """;

        mockMvc.perform(post("/api/enrollments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + studentToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payloadWithSpoofedStudentId))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").isNumber())
            .andExpect(jsonPath("$.studentId").value(12))
            .andExpect(jsonPath("$.courseId").value(1))
            .andExpect(jsonPath("$.courseTitle").value("Java & Spring Boot Microservices"))
            .andExpect(jsonPath("$.enrollmentDate").isNotEmpty())
            .andExpect(jsonPath("$.status").value("ENROLLED"));

        assertThat(enrollmentRepository.existsByStudentIdAndCourseId(12L, 1L)).isTrue();
        assertThat(enrollmentRepository.existsByStudentIdAndCourseId(999L, 1L)).isFalse();
    }

    @Test
    void adminCannotUseStudentEnrollmentEndpoints() throws Exception {
        String adminToken = TestJwtTokens.generateValidToken(testJwtSecret, 1L, "admin@learnora.test", "ADMIN");

        mockMvc.perform(post("/api/enrollments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validRequest(1L))))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.status").value(403));

        mockMvc.perform(get("/api/enrollments/my")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.status").value(403));

        verifyNoInteractions(courseServiceClient);
    }

    @Test
    void handlesNonexistentCourse404InvalidCourseId400Duplicate409AndCourseUnavailable503() throws Exception {
        String studentToken = TestJwtTokens.generateValidToken(testJwtSecret, 7L, "student7@learnora.test", "STUDENT");

        // 400 invalid courseId
        mockMvc.perform(post("/api/enrollments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + studentToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"courseId\": -5}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.status").value(400))
            .andExpect(jsonPath("$.fieldErrors[0].field").value("courseId"));

        // 404 nonexistent course
        when(courseServiceClient.getCourseById(999L)).thenThrow(new CourseNotFoundException(999L));
        mockMvc.perform(post("/api/enrollments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + studentToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validRequest(999L))))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.status").value(404));

        // 503 Course Service unavailable
        when(courseServiceClient.getCourseById(2L))
            .thenThrow(new CourseServiceUnavailableException("Course service is temporarily unavailable."));
        mockMvc.perform(post("/api/enrollments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + studentToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validRequest(2L))))
            .andExpect(status().isServiceUnavailable())
            .andExpect(jsonPath("$.status").value(503));

        // 201 then 409 duplicate enrollment
        when(courseServiceClient.getCourseById(1L))
            .thenReturn(new CourseSummaryDto(1L, "Spring Boot", "Backend", "8 Weeks", "Rahul", BigDecimal.TEN));
        mockMvc.perform(post("/api/enrollments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + studentToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validRequest(1L))))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/enrollments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + studentToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validRequest(1L))))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.status").value(409))
            .andExpect(jsonPath("$.message").value("Student is already enrolled in this course."));
    }

    @Test
    void studentCanRetrieveOwnEnrollmentsAndCannotAccessAnotherStudentsEnrollments() throws Exception {
        Enrollment mine = new Enrollment();
        mine.setStudentId(10L);
        mine.setCourseId(1L);
        mine.setStatus(EnrollmentStatus.ENROLLED);
        enrollmentRepository.saveAndFlush(mine);

        Enrollment other = new Enrollment();
        other.setStudentId(20L);
        other.setCourseId(2L);
        other.setStatus(EnrollmentStatus.ENROLLED);
        enrollmentRepository.saveAndFlush(other);

        String student10Token = TestJwtTokens.generateValidToken(testJwtSecret, 10L, "student10@learnora.test", "STUDENT");

        mockMvc.perform(get("/api/enrollments/my")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + student10Token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].studentId").value(10))
            .andExpect(jsonPath("$[0].courseId").value(1))
            .andExpect(jsonPath("$[0].enrollmentDate").isNotEmpty());

        mockMvc.perform(get("/api/enrollments/student/10")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + student10Token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(get("/api/enrollments/student/20")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + student10Token))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.status").value(403));
    }

    private EnrollRequest validRequest(Long courseId) {
        EnrollRequest req = new EnrollRequest();
        req.setCourseId(courseId);
        return req;
    }
}
