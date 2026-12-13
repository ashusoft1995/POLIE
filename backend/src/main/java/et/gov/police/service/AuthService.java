package et.gov.police.service;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.CitizenRegistrationRequest;
import et.gov.police.dto.EmployeeRegistrationRequest;
import et.gov.police.dto.ForgotPasswordRequest;
import et.gov.police.dto.LoginRequest;
import et.gov.police.dto.LoginResponse;
import et.gov.police.dto.ResetPasswordRequest;
import et.gov.police.dto.VerifyOtpRequest;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.UserRepository;
import et.gov.police.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Locale;

@Service
@Transactional
public class AuthService {
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final EmailService emailService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider tokenProvider,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.emailService = emailService;
    }

    public ApiResponse<LoginResponse> login(LoginRequest request) {
        if (request == null || request.getIdentifier() == null || request.getIdentifier().isBlank()
                || request.getPassword() == null || request.getPassword().isBlank()) {
            return ApiResponse.error("Username/email and password are required.");
        }

        User user = userRepository.findByUsernameOrEmail(request.getIdentifier().trim())
                .orElse(null);
        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return ApiResponse.error("Invalid username/email or password.");
        }
        if (!user.isEnabled() || user.isAccountLocked()) {
            return ApiResponse.error("This account is disabled or locked.");
        }

        user.setLastLoginAt(LocalDateTime.now());
        String role = user.getRole().name();
        LoginResponse response = LoginResponse.builder()
                .accessToken(tokenProvider.generateAccessToken(user.getUsername(), role))
                .refreshToken(tokenProvider.generateRefreshToken(user.getUsername()))
                .tokenType("Bearer")
                .expiresIn(tokenProvider.getExpirationMs() / 1000)
                .user(LoginResponse.UserInfo.builder()
                        .id(user.getId())
                        .username(user.getUsername())
                        .email(user.getEmail())
                        .fullName(user.getFullName())
                        .role(role)
                        .badge(user.getBadge())
                        .rank(user.getRank())
                        .build())
                .build();
        return ApiResponse.success("Login successful.", response);
    }

    public ApiResponse<Void> forgotPassword(ForgotPasswordRequest request) {
        if (request != null && request.getEmail() != null) {
            userRepository.findByEmail(request.getEmail().trim().toLowerCase(Locale.ROOT))
                    .ifPresent(user -> {
                        String otp = String.format(Locale.ROOT, "%06d", SECURE_RANDOM.nextInt(1_000_000));
                        user.setResetOtp(otp);
                        user.setResetOtpExpiry(LocalDateTime.now().plusMinutes(15));
                        userRepository.save(user);
                        emailService.sendOtpEmail(user.getEmail(), user.getFullName(), otp);
                    });
        }
        return ApiResponse.ok("If the account exists, a password reset code has been sent.");
    }

    @Transactional(readOnly = true)
    public ApiResponse<Void> verifyOtp(VerifyOtpRequest request) {
        if (request == null) {
            return ApiResponse.error("Email and code are required.");
        }
        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);
        if (user == null || !user.isResetOtpValid(request.getOtp())) {
            return ApiResponse.error("Invalid or expired reset code.");
        }
        return ApiResponse.ok("Reset code verified.");
    }

    public ApiResponse<Void> resetPassword(ResetPasswordRequest request) {
        if (request == null) {
            return ApiResponse.error("Email, code, and new password are required.");
        }
        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);
        if (user == null || !user.isResetOtpValid(request.getOtp())) {
            return ApiResponse.error("Invalid or expired reset code.");
        }
        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            return ApiResponse.error("Password must be at least 8 characters.");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.clearResetOtp();
        userRepository.save(user);
        return ApiResponse.ok("Password reset successfully.");
    }

    public User register(EmployeeRegistrationRequest request) {
        if (request == null || request.getUsername() == null || request.getUsername().isBlank()
                || request.getEmail() == null || request.getEmail().isBlank()
                || request.getFullName() == null || request.getFullName().isBlank()) {
            throw new ValidationException("Username, email, and full name are required.");
        }
        if (userRepository.existsByEmail(request.getEmail().trim().toLowerCase(Locale.ROOT))
                || userRepository.existsByUsername(request.getUsername().trim())) {
            throw new ValidationException("Username or email is already registered.");
        }
        if (request.getPassword() == null || request.getPassword().length() < 8) {
            throw new ValidationException("Password must be at least 8 characters.");
        }

        Role role;
        try {
            role = Role.valueOf(request.getRole().trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new ValidationException("Invalid user role.");
        }
        User user = new User();
        user.setUsername(request.getUsername().trim());
        user.setEmail(request.getEmail().trim().toLowerCase(Locale.ROOT));
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone());
        user.setRole(role);
        user.setBadge(request.getBadge());
        user.setRank(request.getRank());
        return userRepository.save(user);
    }

    public User registerCitizen(CitizenRegistrationRequest request) {
        if (request == null
                || request.getFullName() == null || request.getFullName().isBlank()
                || request.getUsername() == null || request.getUsername().isBlank()
                || request.getEmail() == null || request.getEmail().isBlank()
                || request.getPhone() == null
                || request.getPassword() == null || request.getPassword().length() < 8) {
            throw new ValidationException("Full name, username, email, phone, and a password of at least 8 characters are required.");
        }

        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        String fullName = request.getFullName().trim();
        String username = request.getUsername().trim();
        String phone = request.getPhone().trim();
        if (email.length() > 60 || fullName.length() > 100 || username.length() > 60) {
            throw new ValidationException("Email and username must be at most 60 characters, and full name at most 100 characters.");
        }
        if (username.length() < 4) {
            throw new ValidationException("Username must be at least 4 characters.");
        }
        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new ValidationException("Please enter a valid email address.");
        }
        if (!phone.matches("^0[79]\\d{8}$")) {
            throw new ValidationException("Phone number must be 10 digits and start with 09 or 07.");
        }

        EmployeeRegistrationRequest registration = new EmployeeRegistrationRequest();
        registration.setUsername(username);
        registration.setEmail(email);
        registration.setPhone(phone);
        registration.setPassword(request.getPassword());
        registration.setFullName(fullName);
        registration.setRole(Role.CITIZEN.name());
        return register(registration);
    }
}
