package com.learnora.auth.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.learnora.auth.config.AdminBootstrapInitializer;
import com.learnora.auth.entity.Role;
import com.learnora.auth.entity.User;
import com.learnora.auth.repository.UserRepository;
import com.learnora.auth.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private ApplicationContext applicationContext;

    @BeforeEach
    void cleanDatabase() {
        userRepository.deleteAll();
    }

    @Test
    void adminBootstrapBeanIsDisabledInTestProfile() {
        assertThat(applicationContext.getBeansOfType(AdminBootstrapInitializer.class)).isEmpty();
    }

    @Test
    void registersStudentHashesPasswordWithBcryptAndIgnoresClientSuppliedAdminRole() throws Exception {
        String payload = """
            {
              "fullName": "Ananya Sharma",
              "email": "ananya.sharma@example.com",
              "password": "Password@123",
              "role": "ADMIN"
            }
            """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.message").value("Student registered successfully."))
            .andExpect(jsonPath("$.user.fullName").value("Ananya Sharma"))
            .andExpect(jsonPath("$.user.email").value("ananya.sharma@example.com"))
            .andExpect(jsonPath("$.user.role").value("STUDENT"))
            .andExpect(jsonPath("$.user.passwordHash").doesNotExist());

        User saved = userRepository.findByEmailIgnoreCase("ananya.sharma@example.com").orElseThrow();
        assertThat(saved.getRole()).isEqualTo(Role.STUDENT);
        assertThat(saved.getPasswordHash()).isNotEqualTo("Password@123");
        assertThat(passwordEncoder.matches("Password@123", saved.getPasswordHash())).isTrue();
    }

    @Test
    void rejectsDuplicateEmailRegistrationWith409Conflict() throws Exception {
        String payload = """
            {
              "fullName": "Ananya Sharma",
              "email": "ananya.sharma@example.com",
              "password": "Password@123"
            }
            """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.status").value(409))
            .andExpect(jsonPath("$.message").value("An account with this email already exists."));
    }

    @Test
    void loginIssuesJwtAndMeEndpointReturnsAuthenticatedProfile() throws Exception {
        String registerPayload = """
            {
              "fullName": "Priya Nair",
              "email": "priya.nair@example.com",
              "password": "Password@123"
            }
            """;
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(registerPayload))
            .andExpect(status().isCreated());

        String loginPayload = """
            {
              "email": "priya.nair@example.com",
              "password": "Password@123"
            }
            """;
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginPayload))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.tokenType").value("Bearer"))
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.email").value("priya.nair@example.com"))
            .andExpect(jsonPath("$.user.role").value("STUDENT"))
            .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginJson.get("token").asText();

        mockMvc.perform(get("/api/auth/me")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("priya.nair@example.com"))
            .andExpect(jsonPath("$.fullName").value("Priya Nair"))
            .andExpect(jsonPath("$.role").value("STUDENT"))
            .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void loginRejectsInvalidPasswordWith401Unauthorized() throws Exception {
        String registerPayload = """
            {
              "fullName": "Karthik Rao",
              "email": "karthik@example.com",
              "password": "Password@123"
            }
            """;
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(registerPayload))
            .andExpect(status().isCreated());

        String badLoginPayload = """
            {
              "email": "karthik@example.com",
              "password": "WrongPassword!"
            }
            """;
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(badLoginPayload))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401))
            .andExpect(jsonPath("$.message").value("Invalid email or password."));
    }

    @Test
    void meEndpointRejectsMissingAndExpiredTokensWith401() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));

        User user = new User();
        user.setFullName("Expired User");
        user.setEmail("expired.user@example.com");
        user.setPasswordHash(passwordEncoder.encode("Password@123"));
        user.setRole(Role.STUDENT);
        User saved = userRepository.save(user);

        String expiredToken = jwtService.generateToken(
            saved,
            Instant.now().minusSeconds(120),
            Instant.now().minusSeconds(60)
        );

        mockMvc.perform(get("/api/auth/me")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + expiredToken))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));
    }
}
