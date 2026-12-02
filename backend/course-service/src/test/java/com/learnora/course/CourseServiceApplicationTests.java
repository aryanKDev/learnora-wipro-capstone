package com.learnora.course;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.learnora.course.dto.CourseRequest;
import com.learnora.course.testutil.TestJwtTokens;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class CourseServiceApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${learnora.jwt.secret}")
    private String testJwtSecret;

    @Test
    void contextLoadsAndHealthEndpointReturnsUp() throws Exception {
        mockMvc.perform(get("/api/courses/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("UP"))
            .andExpect(jsonPath("$.service").value("course-service"));
    }

    @Test
    void endToEndJpaPersistenceAndSearchOnTestDatabase() throws Exception {
        CourseRequest req = new CourseRequest();
        req.setTitle("Spring Boot Microservices");
        req.setCategory("Backend");
        req.setDescription("Build independent Spring Boot services with JPA and MySQL.");
        req.setDuration("8 Weeks");
        req.setTrainer("Rahul Verma");
        req.setFee(new BigDecimal("4999.00"));

        String adminToken = TestJwtTokens.generateValidToken(testJwtSecret, 99L, "admin@learnora.test", "ADMIN");

        mockMvc.perform(post("/api/courses")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").isNumber());

        mockMvc.perform(get("/api/courses/search").param("title", "spring"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].title").value("Spring Boot Microservices"));
    }
}
