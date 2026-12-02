package com.learnora.auth.service;

import com.learnora.auth.dto.AuthResponse;
import com.learnora.auth.dto.LoginRequest;
import com.learnora.auth.dto.RegisterRequest;
import com.learnora.auth.dto.RegisterResponse;
import com.learnora.auth.dto.UserResponse;

/**
 * Service contract for Learnora user registration, authentication, and profile retrieval.
 */
public interface AuthService {

    RegisterResponse registerStudent(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    UserResponse getCurrentUser(Long userId);
}
