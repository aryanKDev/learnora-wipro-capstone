package com.learnora.auth.service;

import com.learnora.auth.dto.AuthResponse;
import com.learnora.auth.dto.LoginRequest;
import com.learnora.auth.dto.RegisterRequest;
import com.learnora.auth.dto.RegisterResponse;
import com.learnora.auth.entity.Role;
import com.learnora.auth.entity.User;
import com.learnora.auth.exception.EmailAlreadyExistsException;
import com.learnora.auth.exception.InvalidCredentialsException;
import com.learnora.auth.repository.UserRepository;
import com.learnora.auth.security.JwtService;
import com.learnora.auth.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private UserRepository userRepository;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private JwtService jwtService;
    private AuthServiceImpl authService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService("learnora-unit-test-secret-key-at-least-32-bytes", 86400000);
        authService = new AuthServiceImpl(userRepository, passwordEncoder, jwtService);
    }

    @Test
    void registerStudentEncodesPasswordWithBcryptAndForcesStudentRole() {
        RegisterRequest request = new RegisterRequest();
        request.setFullName("Ananya Sharma");
        request.setEmail("Ananya.Sharma@Example.com");
        request.setPassword("Password@123");

        when(userRepository.existsByEmailIgnoreCase("ananya.sharma@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(1L);
            u.setCreatedAt(Instant.now());
            return u;
        });

        RegisterResponse response = authService.registerStudent(request);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());

        User persisted = captor.getValue();
        assertThat(persisted.getEmail()).isEqualTo("ananya.sharma@example.com");
        assertThat(persisted.getRole()).isEqualTo(Role.STUDENT);
        assertThat(persisted.getPasswordHash()).startsWith("$2");
        assertThat(persisted.getPasswordHash()).isNotEqualTo("Password@123");
        assertThat(passwordEncoder.matches("Password@123", persisted.getPasswordHash())).isTrue();
        assertThat(response.user().role()).isEqualTo(Role.STUDENT);
    }

    @Test
    void registerStudentRejectsDuplicateEmail() {
        RegisterRequest request = new RegisterRequest();
        request.setFullName("Ananya Sharma");
        request.setEmail("duplicate@example.com");
        request.setPassword("Password@123");

        when(userRepository.existsByEmailIgnoreCase("duplicate@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.registerStudent(request))
            .isInstanceOf(EmailAlreadyExistsException.class)
            .hasMessage("An account with this email already exists.");
    }

    @Test
    void loginReturnsJwtForValidCredentials() {
        User user = new User();
        user.setId(5L);
        user.setFullName("Rahul Verma");
        user.setEmail("rahul@example.com");
        user.setPasswordHash(passwordEncoder.encode("StrongPass@1"));
        user.setRole(Role.STUDENT);

        when(userRepository.findByEmailIgnoreCase("rahul@example.com")).thenReturn(Optional.of(user));

        LoginRequest request = new LoginRequest();
        request.setEmail("rahul@example.com");
        request.setPassword("StrongPass@1");

        AuthResponse response = authService.login(request);

        assertThat(response.tokenType()).isEqualTo("Bearer");
        assertThat(response.token()).isNotBlank();
        assertThat(response.user().id()).isEqualTo(5L);
        assertThat(response.user().role()).isEqualTo(Role.STUDENT);
    }

    @Test
    void loginRejectsWrongPasswordWithGenericError() {
        User user = new User();
        user.setId(5L);
        user.setEmail("rahul@example.com");
        user.setPasswordHash(passwordEncoder.encode("StrongPass@1"));
        user.setRole(Role.STUDENT);

        when(userRepository.findByEmailIgnoreCase("rahul@example.com")).thenReturn(Optional.of(user));

        LoginRequest request = new LoginRequest();
        request.setEmail("rahul@example.com");
        request.setPassword("WrongPassword");

        assertThatThrownBy(() -> authService.login(request))
            .isInstanceOf(InvalidCredentialsException.class)
            .hasMessage("Invalid email or password.");
    }
}
