package et.gov.police.service;

import et.gov.police.dto.LoginRequest;
import et.gov.police.dto.LoginResponse;
import et.gov.police.dto.EmployeeRegistrationRequest;
import et.gov.police.model.User;
import et.gov.police.model.Role;
import et.gov.police.repository.UserRepository;
import et.gov.police.security.JwtTokenProvider;
import et.gov.police.exception.ValidationException;
import et.gov.police.exception.ResourceNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Service for Authentication
 */
@Slf4j
@Service
@Transactional
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    /**
     * Login user
     */
    public LoginResponse login(LoginRequest request) {
        log.info("Attempting login for email: {}", request.getEmail());
        
        validateLoginRequest(request);
        
        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> {
                log.warn("Login failed - user not found: {}", request.getEmail());
                return new ValidationException("Invalid email or password");
            });
        
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            log.warn("Login failed - invalid password for: {}", request.getEmail());
            throw new ValidationException("Invalid email or password");
        }
        
        if (!user.isActive()) {
            log.warn("Login failed - user inactive: {}", request.getEmail());
            throw new ValidationException("User account is inactive");
        }
        
        // Generate JWT token
        String token = tokenProvider.generateToken(user.getId(), user.getEmail(), user.getRole());
        LocalDateTime expiresAt = LocalDateTime.now().plusHours(24);
        
        log.info("Login successful for: {}", request.getEmail());
        
        return LoginResponse.builder()
            .token(token)
            .email(user.getEmail())
            .role(user.getRole().toString())
            .userId(user.getId())
            .expiresAt(expiresAt)
            .build();
    }

    /**
     * Register new user
     */
    public User register(EmployeeRegistrationRequest request) {
        log.info("Registering new user: {}", request.getEmail());
        
        validateRegistrationRequest(request);
        
        // Check if email already exists
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            log.warn("Registration failed - email already exists: {}", request.getEmail());
            throw new ValidationException("Email already registered");
        }
        
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.valueOf(request.getRole()));
        user.setActive(true);
        user.setCreatedAt(LocalDateTime.now());
        
        User saved = userRepository.save(user);
        log.info("User registered successfully: {}", request.getEmail());
        return saved;
    }

    /**
     * Validate login request
     */
    private void validateLoginRequest(LoginRequest request) {
        if (request.getEmail() == null || request.getEmail().isEmpty()) {
            throw new ValidationException("Email is required");
        }
        
        if (request.getPassword() == null || request.getPassword().isEmpty()) {
            throw new ValidationException("Password is required");
        }
    }

    /**
     * Validate registration request
     */
    private void validateRegistrationRequest(EmployeeRegistrationRequest request) {
        if (request.getEmail() == null || request.getEmail().isEmpty()) {
            throw new ValidationException("Email is required");
        }
        
        if (!request.getEmail().matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
            throw new ValidationException("Invalid email format");
        }
        
        if (request.getPassword() == null || request.getPassword().length() < 8) {
            throw new ValidationException("Password must be at least 8 characters");
        }
        
        if (!request.getPassword().matches(".*[A-Z].*")) {
            throw new ValidationException("Password must contain uppercase letter");
        }
        
        if (!request.getPassword().matches(".*[a-z].*")) {
            throw new ValidationException("Password must contain lowercase letter");
        }
        
        if (!request.getPassword().matches(".*[0-9].*")) {
            throw new ValidationException("Password must contain number");
        }
        
        if (request.getRole() == null || request.getRole().isEmpty()) {
            throw new ValidationException("Role is required");
        }
    }
}
