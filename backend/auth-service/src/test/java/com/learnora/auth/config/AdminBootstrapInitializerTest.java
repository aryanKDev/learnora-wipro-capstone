package com.learnora.auth.config;

import com.learnora.auth.entity.Role;
import com.learnora.auth.entity.User;
import com.learnora.auth.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminBootstrapInitializerTest {

    @Mock
    private UserRepository userRepository;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Test
    void skipsBootstrapWhenEnvVarsAreBlank() {
        AdminBootstrapInitializer initializer =
            new AdminBootstrapInitializer(userRepository, passwordEncoder, "", "");

        initializer.run(new DefaultApplicationArguments());

        verify(userRepository, never()).save(any());
    }

    @Test
    void createsAdminAccountWithBcryptPasswordWhenConfiguredAndMissing() {
        when(userRepository.findByEmailIgnoreCase("admin@learnora.local"))
            .thenReturn(Optional.empty());

        AdminBootstrapInitializer initializer = new AdminBootstrapInitializer(
            userRepository,
            passwordEncoder,
            "Admin@Learnora.Local",
            "AdminPass#123"
        );

        initializer.run(new DefaultApplicationArguments());

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());

        User saved = captor.getValue();
        assertThat(saved.getEmail()).isEqualTo("admin@learnora.local");
        assertThat(saved.getRole()).isEqualTo(Role.ADMIN);
        assertThat(saved.getPasswordHash()).isNotEqualTo("AdminPass#123");
        assertThat(passwordEncoder.matches("AdminPass#123", saved.getPasswordHash())).isTrue();
    }

    @Test
    void doesNotOverwriteExistingAccountPassword() {
        User existing = new User();
        existing.setId(1L);
        existing.setEmail("admin@learnora.local");
        existing.setPasswordHash("existing-bcrypt-hash");
        existing.setRole(Role.ADMIN);

        when(userRepository.findByEmailIgnoreCase("admin@learnora.local"))
            .thenReturn(Optional.of(existing));

        AdminBootstrapInitializer initializer = new AdminBootstrapInitializer(
            userRepository,
            passwordEncoder,
            "admin@learnora.local",
            "NewPass#123"
        );

        initializer.run(new DefaultApplicationArguments());

        verify(userRepository, never()).save(any());
        assertThat(existing.getPasswordHash()).isEqualTo("existing-bcrypt-hash");
    }

    @Test
    void rejectsShortBootstrapPassword() {
        AdminBootstrapInitializer initializer = new AdminBootstrapInitializer(
            userRepository,
            passwordEncoder,
            "admin@learnora.local",
            "short"
        );

        assertThatThrownBy(() -> initializer.run(new DefaultApplicationArguments()))
            .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void skipsBootstrapWhenPasswordIsBlankEvenIfEmailIsSet() {
        AdminBootstrapInitializer initializer = new AdminBootstrapInitializer(
            userRepository,
            passwordEncoder,
            "admin@learnora.local",
            "   "
        );

        initializer.run(new DefaultApplicationArguments());

        verify(userRepository, never()).save(any());
    }

    @Test
    void doesNotElevateOrOverwriteExistingStudentAccount() {
        User existingStudent = new User();
        existingStudent.setId(2L);
        existingStudent.setEmail("student@learnora.local");
        existingStudent.setPasswordHash("existing-student-hash");
        existingStudent.setRole(Role.STUDENT);

        when(userRepository.findByEmailIgnoreCase("student@learnora.local"))
            .thenReturn(Optional.of(existingStudent));

        AdminBootstrapInitializer initializer = new AdminBootstrapInitializer(
            userRepository,
            passwordEncoder,
            "STUDENT@Learnora.Local",
            "AdminPass#123"
        );

        initializer.run(new DefaultApplicationArguments());

        verify(userRepository, never()).save(any());
        assertThat(existingStudent.getRole()).isEqualTo(Role.STUDENT);
        assertThat(existingStudent.getPasswordHash()).isEqualTo("existing-student-hash");
    }

    @Test
    void acceptsExactMinimumEightCharacterPasswordBoundary() {
        when(userRepository.findByEmailIgnoreCase("admin8@learnora.local"))
            .thenReturn(Optional.empty());

        AdminBootstrapInitializer initializer = new AdminBootstrapInitializer(
            userRepository,
            passwordEncoder,
            "admin8@learnora.local",
            "Eight888"
        );

        initializer.run(new DefaultApplicationArguments());

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());

        User saved = captor.getValue();
        assertThat(saved.getRole()).isEqualTo(Role.ADMIN);
        assertThat(passwordEncoder.matches("Eight888", saved.getPasswordHash())).isTrue();
    }
}
