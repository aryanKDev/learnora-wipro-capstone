package com.learnora.auth.config;

import com.learnora.auth.entity.Role;
import com.learnora.auth.entity.User;
import com.learnora.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;

/**
 * Controlled local ADMIN account bootstrap triggered only when explicit
 * LEARNORA_ADMIN_EMAIL and LEARNORA_ADMIN_PASSWORD environment variables are provided.
 * Disabled under the 'test' profile and never overwrites existing accounts.
 */
@Component
@Profile("!test")
public class AdminBootstrapInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapInitializer.class);
    private static final int MIN_ADMIN_PASSWORD_LENGTH = 8;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public AdminBootstrapInitializer(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        @Value("${learnora.admin.email:}") String adminEmail,
        @Value("${learnora.admin.password:}") String adminPassword
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            log.info("Admin bootstrap skipped: admin environment variables are not configured.");
            return;
        }

        if (adminPassword.length() < MIN_ADMIN_PASSWORD_LENGTH) {
            throw new IllegalStateException(
                "LEARNORA_ADMIN_PASSWORD must be at least 8 characters when admin bootstrap is enabled."
            );
        }

        String normalizedEmail = adminEmail.trim().toLowerCase(Locale.ROOT);
        Optional<User> existing = userRepository.findByEmailIgnoreCase(normalizedEmail);
        if (existing.isPresent()) {
            log.info("Admin bootstrap skipped: configured account already exists.");
            return;
        }

        User admin = new User();
        admin.setFullName("Learnora Administrator");
        admin.setEmail(normalizedEmail);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);

        userRepository.save(admin);
        log.info("Controlled initial ADMIN account created.");
    }
}
