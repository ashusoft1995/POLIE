package et.gov.police.service;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.ActivateAccountRequest;
import et.gov.police.dto.CitizenRegistrationRequest;
import et.gov.police.dto.CitizenSignupOtpRequest;
import et.gov.police.dto.EmployeeRegistrationRequest;
import et.gov.police.dto.ForgotPasswordRequest;
import et.gov.police.dto.LoginRequest;
import et.gov.police.dto.LoginResponse;
import et.gov.police.dto.ResetPasswordRequest;
import et.gov.police.dto.VerifyOtpRequest;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.model.CitizenSignupChallenge;
import et.gov.police.repository.CitizenSignupChallengeRepository;
import et.gov.police.repository.UserRepository;
import et.gov.police.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Optional;

@Service
@Transactional
public class AuthService {
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final EmailService emailService;
    private final CitizenSignupChallengeRepository signupChallengeRepository;
    private final CitizenNumberService citizenNumberService;
    private final AuditLoggingService auditLoggingService;

    public AuthService(
            UserRepository userRepository,
            CitizenSignupChallengeRepository signupChallengeRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider tokenProvider,
            EmailService emailService,
            CitizenNumberService citizenNumberService,
            AuditLoggingService auditLoggingService) {
        this.userRepository = userRepository;
        this.signupChallengeRepository = signupChallengeRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.emailService = emailService;
        this.citizenNumberService = citizenNumberService;
        this.auditLoggingService = auditLoggingService;
    }

    public ApiResponse<LoginResponse> login(LoginRequest request) {
        if (request == null || request.getIdentifier() == null || request.getIdentifier().isBlank()
                || request.getPassword() == null || request.getPassword().isBlank()) {
            return ApiResponse.error("Username/email and password are required.");
        }

        String identifier = request.getIdentifier().trim();
        User user = userRepository.findByUsernameOrEmail(identifier)
                .orElseGet(() -> userRepository
                        .findByEmail(identifier.toLowerCase(Locale.ROOT))
                        .orElse(null));
        if (user == null) {
            auditLoggingService.logLogin(identifier, false);
            return ApiResponse.error("Invalid username/email or password.");
        }
        if (!user.isAccountActivated() || !user.isEnabled() || user.isArchived() || user.isAccountLocked()) {
            auditLoggingService.logLogin(identifier, false);
            return ApiResponse.error("This account is disabled or locked.");
        }
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            int failedAttempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(failedAttempts);
            if (failedAttempts >= 5) {
                user.setAccountLocked(true);
                userRepository.save(user);
                auditLoggingService.logLogin(identifier, false);
                return ApiResponse.error("Too many failed login attempts. This account is locked.");
            }
            userRepository.save(user);
            auditLoggingService.logLogin(identifier, false);
            return ApiResponse.error("Invalid username/email or password.");
        }

        user.setFailedLoginAttempts(0);
        auditLoggingService.logLogin(user.getUsername(), true);
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);
        String role = user.getRole().name();
        LoginResponse response = LoginResponse.builder()
                .accessToken(tokenProvider.generateAccessToken(user.getUsername(), role))
                .refreshToken(tokenProvider.generateRefreshToken(user.getUsername()))
                .tokenType("Bearer")
                .expiresIn(tokenProvider.getExpirationMs() / 1000)
                .user(LoginResponse.UserInfo.builder()
                        .id(user.getId())
                        .citizenNumber(user.getCitizenNumber())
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

    public ApiResponse<Void> activateOfficerAccount(ActivateAccountRequest request) {
        if (request == null || request.token() == null || request.token().isBlank()) {
            return ApiResponse.error("A valid activation link is required.");
        }
        if (request.password() == null || request.password().length() < 8) {
            return ApiResponse.error("Password must be at least 8 characters.");
        }
        if (!request.password().equals(request.confirmPassword())) {
            return ApiResponse.error("Passwords do not match.");
        }

        User user = userRepository.findByActivationTokenHash(hashToken(request.token()))
                .orElse(null);
        if (user == null || !user.hasValidActivationTokenAt(LocalDateTime.now())) {
            return ApiResponse.error("This activation link is invalid, expired, or already used.");
        }

        user.setPassword(passwordEncoder.encode(request.password()));
        user.clearActivationToken();
        user.setAccountActivated(true);
        user.setEnabled(true);
        userRepository.save(user);
        return ApiResponse.success("Your officer account is activated. You can now sign in.");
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
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmail(email)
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
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmail(email)
                .orElse(null);
        if (user == null || !user.isResetOtpValid(request.getOtp())) {
            return ApiResponse.error("Invalid or expired reset code.");
        }
        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            return ApiResponse.error("Password must be at least 8 characters.");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.clearResetOtp();
        user.setFailedLoginAttempts(0);
        user.setAccountLocked(false);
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
        if (role == Role.CITIZEN) {
            user.setCitizenNumber(citizenNumberService.nextCitizenNumber());
        }
        user.setBadge(request.getBadge());
        user.setRank(request.getRank());
        return userRepository.save(user);
    }

    public void startCitizenRegistration(CitizenRegistrationRequest request) {
        CitizenRegistrationRequest normalized = validateCitizenRegistration(request);
        if (userRepository.existsByEmail(normalized.getEmail())) {
            throw new ValidationException("This email is already registered.");
        }
        if (userRepository.existsByUsername(normalized.getUsername())) {
            throw new ValidationException("This username is already registered.");
        }
        LocalDateTime now = LocalDateTime.now();
        signupChallengeRepository.deleteByExpiresAtBefore(now.minusMinutes(15));

        Optional<CitizenSignupChallenge> byEmail =
                signupChallengeRepository.findByEmail(normalized.getEmail());
        Optional<CitizenSignupChallenge> byUsername =
                signupChallengeRepository.findByUsername(normalized.getUsername());
        if (byUsername.isPresent()
                && (byEmail.isEmpty() || !byUsername.get().getId().equals(byEmail.get().getId()))) {
            throw new ValidationException("This username already has a pending verification.");
        }

        CitizenSignupChallenge challenge = byEmail.orElseGet(CitizenSignupChallenge::new);
        if (challenge.getId() != null && challenge.getResendAvailableAt().isAfter(now)) {
            throw new ValidationException("A verification code was already sent. Please wait before requesting another.");
        }
        applyCitizenRegistration(challenge, normalized);
        String otp = newSignupOtp();
        challenge.setOtpHash(passwordEncoder.encode(otp));
        challenge.setExpiresAt(now.plusSeconds(60));
        challenge.setResendAvailableAt(now.plusSeconds(60));
        challenge.setFailedAttempts(0);
        signupChallengeRepository.save(challenge);
        emailService.sendCitizenSignupOtp(challenge.getEmail(), challenge.getFullName(), otp);
    }

    public ApiResponse<Void> verifyCitizenRegistration(CitizenSignupOtpRequest request) {
        if (request == null || request.getEmail() == null || request.getOtp() == null
                || !request.getOtp().matches("\\d{6}")) {
            return ApiResponse.error("Enter the six-digit verification code.");
        }

        CitizenSignupChallenge challenge = signupChallengeRepository
                .findByEmail(request.getEmail().trim().toLowerCase(Locale.ROOT))
                .orElse(null);
        if (challenge == null) {
            return ApiResponse.error("No pending registration was found. Start sign up again.");
        }
        if (!challenge.getExpiresAt().isAfter(LocalDateTime.now())) {
            return ApiResponse.error("The verification code expired. Resend a code to continue.");
        }
        if (!passwordEncoder.matches(request.getOtp(), challenge.getOtpHash())) {
            int failedAttempts = challenge.getFailedAttempts() + 1;
            if (failedAttempts >= 5) {
                signupChallengeRepository.delete(challenge);
                return ApiResponse.error("Too many incorrect codes. Start sign up again.");
            }
            challenge.setFailedAttempts(failedAttempts);
            signupChallengeRepository.save(challenge);
            return ApiResponse.error("Incorrect verification code.");
        }
        if (userRepository.existsByEmail(challenge.getEmail())
                || userRepository.existsByUsername(challenge.getUsername())) {
            signupChallengeRepository.delete(challenge);
            return ApiResponse.error("This email or username is already registered.");
        }

        User user = new User();
        user.setUsername(challenge.getUsername());
        user.setEmail(challenge.getEmail());
        user.setPassword(challenge.getPasswordHash());
        user.setFullName(challenge.getFullName());
        user.setPhone(challenge.getPhone());
        user.setRole(Role.CITIZEN);
        user.setCitizenNumber(citizenNumberService.nextCitizenNumber());
        userRepository.save(user);
        signupChallengeRepository.delete(challenge);
        return ApiResponse.success("Email verified. Your citizen account has been created.");
    }

    public void resendCitizenRegistrationOtp(CitizenSignupOtpRequest request) {
        if (request == null || request.getEmail() == null || request.getEmail().isBlank()) {
            throw new ValidationException("Email is required.");
        }
        CitizenSignupChallenge challenge = signupChallengeRepository
                .findByEmail(request.getEmail().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ValidationException("No pending registration was found."));
        LocalDateTime now = LocalDateTime.now();
        if (challenge.getResendAvailableAt().isAfter(now)) {
            throw new ValidationException("Please wait before requesting another verification code.");
        }
        String otp = newSignupOtp();
        challenge.setOtpHash(passwordEncoder.encode(otp));
        challenge.setExpiresAt(now.plusSeconds(60));
        challenge.setResendAvailableAt(now.plusSeconds(60));
        challenge.setFailedAttempts(0);
        signupChallengeRepository.save(challenge);
        emailService.sendCitizenSignupOtp(challenge.getEmail(), challenge.getFullName(), otp);
    }

    @Scheduled(fixedDelay = 60_000)
    public void deleteExpiredCitizenSignupChallenges() {
        signupChallengeRepository.deleteByExpiresAtBefore(LocalDateTime.now().minusMinutes(15));
    }

    private CitizenRegistrationRequest validateCitizenRegistration(CitizenRegistrationRequest request) {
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
        if (!fullName.matches("^[\\p{L}]+(?:[ '\\u2019-][\\p{L}]+)*$")) {
            throw new ValidationException("Full name may contain letters, spaces, apostrophes, or hyphens only.");
        }
        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new ValidationException("Please enter a valid email address.");
        }
        if (!phone.matches("^0[79]\\d{8}$")) {
            throw new ValidationException("Phone number must be 10 digits and start with 09 or 07.");
        }

        request.setEmail(email);
        request.setFullName(fullName);
        request.setUsername(username);
        request.setPhone(phone);
        return request;
    }

    private void applyCitizenRegistration(
            CitizenSignupChallenge challenge, CitizenRegistrationRequest request) {
        challenge.setEmail(request.getEmail());
        challenge.setUsername(request.getUsername());
        challenge.setFullName(request.getFullName());
        challenge.setPhone(request.getPhone());
        challenge.setPasswordHash(passwordEncoder.encode(request.getPassword()));
    }

    private String newSignupOtp() {
        return String.format(Locale.ROOT, "%06d", SECURE_RANDOM.nextInt(1_000_000));
    }

    public static String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is unavailable.", e);
        }
    }
}
