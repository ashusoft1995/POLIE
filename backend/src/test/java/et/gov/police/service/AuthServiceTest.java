package et.gov.police.service;

import et.gov.police.dto.CitizenRegistrationRequest;
import et.gov.police.dto.CitizenSignupOtpRequest;
import et.gov.police.dto.ActivateAccountRequest;
import et.gov.police.dto.LoginRequest;
import et.gov.police.dto.ResetPasswordRequest;
import et.gov.police.dto.VerifyOtpRequest;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.CitizenSignupChallenge;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.CitizenSignupChallengeRepository;
import et.gov.police.repository.UserRepository;
import et.gov.police.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock
    private UserRepository userRepository;
    @Mock
    private CitizenSignupChallengeRepository signupChallengeRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtTokenProvider tokenProvider;
    @Mock
    private EmailService emailService;
    @Mock
    private CitizenNumberService citizenNumberService;
    @Mock
    private AuditLoggingService auditLoggingService;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(
                userRepository, signupChallengeRepository, passwordEncoder, tokenProvider,
                emailService, citizenNumberService, auditLoggingService);
    }

    @Test
    void failedLoginIsRecordedInAuditLogs() {
        LoginRequest request = new LoginRequest();
        request.setIdentifier("unknown-user");
        request.setPassword("bad-password");
        when(userRepository.findByUsernameOrEmail("unknown-user")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("unknown-user")).thenReturn(Optional.empty());

        var result = authService.login(request);

        assertFalse(result.isSuccess());
        verify(auditLoggingService).logLogin("unknown-user", false);
    }

    @Test
    void fiveFailedLoginsLockExistingAccount() {
        User user = User.builder()
                .username("head")
                .email("head@example.com")
                .password("hashed-password")
                .role(Role.POLICE_HEAD)
                .build();
        user.setFailedLoginAttempts(4);
        LoginRequest request = new LoginRequest();
        request.setIdentifier("head");
        request.setPassword("wrong-password");
        when(userRepository.findByUsernameOrEmail("head")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", "hashed-password")).thenReturn(false);
        when(userRepository.save(user)).thenReturn(user);

        var result = authService.login(request);

        assertFalse(result.isSuccess());
        assertTrue(user.isAccountLocked());
        assertEquals(5, user.getFailedLoginAttempts());
        assertTrue(result.getMessage().contains("locked"));
        verify(auditLoggingService).logLogin("head", false);
        verify(userRepository).save(user);
    }

    @Test
    void successfulLoginResetsFailedLoginAttempts() {
        User user = User.builder()
                .username("head")
                .email("head@example.com")
                .password("hashed-password")
                .role(Role.POLICE_HEAD)
                .build();
        user.setFailedLoginAttempts(3);
        LoginRequest request = new LoginRequest();
        request.setIdentifier("head");
        request.setPassword("correct-password");
        when(userRepository.findByUsernameOrEmail("head")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("correct-password", "hashed-password")).thenReturn(true);
        when(tokenProvider.generateAccessToken("head", Role.POLICE_HEAD.name())).thenReturn("access-token");
        when(tokenProvider.generateRefreshToken("head")).thenReturn("refresh-token");
        when(tokenProvider.getExpirationMs()).thenReturn(60_000L);
        when(userRepository.save(user)).thenReturn(user);

        var result = authService.login(request);

        assertTrue(result.isSuccess());
        assertEquals(0, user.getFailedLoginAttempts());
        verify(userRepository).save(user);
    }

    @Test
    void successfulLoginIsRecordedInAuditLogs() {
        User user = new User();
        user.setId(1L);
        user.setUsername("head");
        user.setEmail("head@example.com");
        user.setPassword("hashed-password");
        user.setRole(Role.POLICE_HEAD);
        user.setEnabled(true);
        user.setAccountActivated(true);

        LoginRequest request = new LoginRequest();
        request.setIdentifier("head");
        request.setPassword("correct-password");
        when(userRepository.findByUsernameOrEmail("head")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("correct-password", "hashed-password")).thenReturn(true);
        when(tokenProvider.generateAccessToken("head", Role.POLICE_HEAD.name())).thenReturn("access-token");
        when(tokenProvider.generateRefreshToken("head")).thenReturn("refresh-token");
        when(tokenProvider.getExpirationMs()).thenReturn(60_000L);
        when(userRepository.save(user)).thenReturn(user);

        var result = authService.login(request);

        assertTrue(result.isSuccess());
        verify(auditLoggingService).logLogin("head", true);
    }

    @Test
    void registrationSendsOtpAndDoesNotCreateAccountBeforeVerification() {
        when(signupChallengeRepository.findByEmail("citizen@example.com")).thenReturn(Optional.empty());
        when(signupChallengeRepository.findByUsername("citizen1")).thenReturn(Optional.empty());
        when(passwordEncoder.encode(any())).thenAnswer(invocation -> "hashed:" + invocation.getArgument(0));

        authService.startCitizenRegistration(registrationRequest());

        ArgumentCaptor<CitizenSignupChallenge> challengeCaptor =
                ArgumentCaptor.forClass(CitizenSignupChallenge.class);
        verify(signupChallengeRepository).save(challengeCaptor.capture());
        CitizenSignupChallenge challenge = challengeCaptor.getValue();
        assertEquals("citizen@example.com", challenge.getEmail());
        assertEquals("citizen1", challenge.getUsername());
        assertEquals("Citizen Example", challenge.getFullName());
        assertEquals("0912345678", challenge.getPhone());
        assertEquals("hashed:secure-pass", challenge.getPasswordHash());
        assertTrue(challenge.getOtpHash().startsWith("hashed:"));
        assertEquals(0, challenge.getFailedAttempts());
        verify(emailService).sendCitizenSignupOtp(any(), any(), any());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void accountIsCreatedAsCitizenOnlyAfterValidEmailCode() {
        CitizenSignupChallenge challenge = pendingChallenge();
        when(signupChallengeRepository.findByEmail("citizen@example.com"))
                .thenReturn(Optional.of(challenge));
        when(passwordEncoder.matches("123456", "hashed-otp")).thenReturn(true);
        when(citizenNumberService.nextCitizenNumber()).thenReturn("0001");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = authService.verifyCitizenRegistration(otpRequest("123456"));

        assertTrue(result.isSuccess());
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User user = userCaptor.getValue();
        assertEquals(Role.CITIZEN, user.getRole());
        assertEquals("0001", user.getCitizenNumber());
        assertEquals("citizen1", user.getUsername());
        assertEquals("citizen@example.com", user.getEmail());
        assertEquals("0912345678", user.getPhone());
        assertEquals("hashed-password", user.getPassword());
        verify(signupChallengeRepository).delete(challenge);
    }

    @Test
    void invalidOtpDoesNotCreateAccountAndTracksFailedAttempts() {
        CitizenSignupChallenge challenge = pendingChallenge();
        when(signupChallengeRepository.findByEmail("citizen@example.com"))
                .thenReturn(Optional.of(challenge));
        when(passwordEncoder.matches("000000", "hashed-otp")).thenReturn(false);

        var result = authService.verifyCitizenRegistration(otpRequest("000000"));

        assertFalse(result.isSuccess());
        assertEquals(1, challenge.getFailedAttempts());
        verify(signupChallengeRepository).save(challenge);
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void expiredOtpCanBeResent() {
        CitizenSignupChallenge challenge = pendingChallenge();
        challenge.setExpiresAt(LocalDateTime.now().minusSeconds(1));
        challenge.setResendAvailableAt(LocalDateTime.now().minusSeconds(1));
        when(signupChallengeRepository.findByEmail("citizen@example.com"))
                .thenReturn(Optional.of(challenge));
        when(passwordEncoder.encode(any())).thenAnswer(invocation -> "hashed:" + invocation.getArgument(0));

        authService.resendCitizenRegistrationOtp(otpRequest(""));

        assertTrue(challenge.getExpiresAt().isAfter(LocalDateTime.now()));
        assertTrue(challenge.getResendAvailableAt().isAfter(LocalDateTime.now()));
        verify(signupChallengeRepository).save(challenge);
        verify(emailService).sendCitizenSignupOtp(any(), any(), any());
    }

    @Test
    void expiredOtpVerificationPromptsForResendWithoutDeletingRegistration() {
        CitizenSignupChallenge challenge = pendingChallenge();
        challenge.setExpiresAt(LocalDateTime.now().minusSeconds(1));
        when(signupChallengeRepository.findByEmail("citizen@example.com"))
                .thenReturn(Optional.of(challenge));

        var result = authService.verifyCitizenRegistration(otpRequest("123456"));

        assertFalse(result.isSuccess());
        assertTrue(result.getMessage().contains("Resend"));
        verify(signupChallengeRepository, never()).delete(challenge);
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void passwordResetOtpLookupNormalizesEmailCase() {
        User user = User.builder()
                .username("citizen1")
                .email("citizen@example.com")
                .password("old-password")
                .fullName("Citizen Example")
                .role(Role.CITIZEN)
                .build();
        user.setResetOtp("123456");
        user.setResetOtpExpiry(LocalDateTime.now().plusMinutes(10));
        when(userRepository.findByEmail("citizen@example.com")).thenReturn(Optional.of(user));

        VerifyOtpRequest request = new VerifyOtpRequest();
        request.setEmail(" Citizen@Example.com ");
        request.setOtp("123456");

        var result = authService.verifyOtp(request);

        assertTrue(result.isSuccess());
    }

    @Test
    void resetPasswordNormalizesEmailAndUpdatesPassword() {
        User user = User.builder()
                .username("citizen1")
                .email("citizen@example.com")
                .password("old-password")
                .fullName("Citizen Example")
                .role(Role.CITIZEN)
                .build();
        user.setResetOtp("123456");
        user.setResetOtpExpiry(LocalDateTime.now().plusMinutes(10));
        when(userRepository.findByEmail("citizen@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("new-password")).thenReturn("hashed-new-password");

        ResetPasswordRequest request = new ResetPasswordRequest();
        request.setEmail(" Citizen@Example.com ");
        request.setOtp("123456");
        request.setNewPassword("new-password");

        var result = authService.resetPassword(request);

        assertTrue(result.isSuccess());
        assertEquals("hashed-new-password", user.getPassword());
        assertEquals(null, user.getResetOtp());
        assertEquals(null, user.getResetOtpExpiry());
    }

    @Test
    void officerActivationSetsPasswordEnablesAccountAndConsumesTokenOnce() {
        User user = User.builder()
                .username("BADGE-123")
                .email("officer@example.com")
                .password("random-hash")
                .fullName("Officer Example")
                .role(Role.DETECTIVE)
                .enabled(false)
                .accountActivated(false)
                .build();
        String activationToken = "one-time-activation-token";
        user.setActivationTokenHash(AuthService.hashToken(activationToken));
        user.setActivationTokenExpiry(LocalDateTime.now().plusHours(1));
        when(userRepository.findByActivationTokenHash(AuthService.hashToken(activationToken)))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.encode("new-secure-password")).thenReturn("hashed-new-password");

        var result = authService.activateOfficerAccount(
                new ActivateAccountRequest(activationToken, "new-secure-password", "new-secure-password"));

        assertTrue(result.isSuccess());
        assertEquals("hashed-new-password", user.getPassword());
        assertTrue(user.isAccountActivated());
        assertTrue(user.isEnabled());
        assertEquals(null, user.getActivationTokenHash());
        assertEquals(null, user.getActivationTokenExpiry());

        var repeated = authService.activateOfficerAccount(
                new ActivateAccountRequest(activationToken, "new-secure-password", "new-secure-password"));
        assertFalse(repeated.isSuccess());
        verify(userRepository).save(user);
    }

    @Test
    void expiredOfficerActivationTokenIsRejectedWithoutChangingAccount() {
        User user = User.builder()
                .username("BADGE-123")
                .email("officer@example.com")
                .password("random-hash")
                .role(Role.PREVENTIVE)
                .enabled(false)
                .accountActivated(false)
                .build();
        String activationToken = "expired-token";
        user.setActivationTokenHash(AuthService.hashToken(activationToken));
        user.setActivationTokenExpiry(LocalDateTime.now().minusSeconds(1));
        when(userRepository.findByActivationTokenHash(AuthService.hashToken(activationToken)))
                .thenReturn(Optional.of(user));

        var result = authService.activateOfficerAccount(
                new ActivateAccountRequest(activationToken, "new-secure-password", "new-secure-password"));

        assertFalse(result.isSuccess());
        assertFalse(user.isAccountActivated());
        assertFalse(user.isEnabled());
        verify(userRepository, never()).save(user);
    }

    @Test
    void officerActivationRejectsMismatchedPasswords() {
        var result = authService.activateOfficerAccount(
                new ActivateAccountRequest("token", "new-secure-password", "different-password"));

        assertFalse(result.isSuccess());
        verifyNoInteractions(userRepository, passwordEncoder);
    }

    @Test
    void registrationRejectsInvalidFieldsBeforeSendingEmail() {
        CitizenRegistrationRequest request = registrationRequest();
        request.setFullName("Citizen 123");

        assertThrows(ValidationException.class, () -> authService.startCitizenRegistration(request));
        verifyNoInteractions(signupChallengeRepository, passwordEncoder, emailService);
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void registrationRejectsAnAlreadyRegisteredEmail() {
        when(userRepository.existsByEmail("citizen@example.com")).thenReturn(true);

        ValidationException error = assertThrows(
                ValidationException.class,
                () -> authService.startCitizenRegistration(registrationRequest()));

        assertTrue(error.getMessage().contains("email is already registered"));
        verifyNoInteractions(signupChallengeRepository, passwordEncoder, emailService);
    }

    private static CitizenRegistrationRequest registrationRequest() {
        CitizenRegistrationRequest request = new CitizenRegistrationRequest();
        request.setFullName(" Citizen Example ");
        request.setUsername("citizen1");
        request.setEmail(" Citizen@Example.com ");
        request.setPhone("0912345678");
        request.setPassword("secure-pass");
        return request;
    }

    private static CitizenSignupChallenge pendingChallenge() {
        CitizenSignupChallenge challenge = new CitizenSignupChallenge();
        challenge.setEmail("citizen@example.com");
        challenge.setUsername("citizen1");
        challenge.setFullName("Citizen Example");
        challenge.setPhone("0912345678");
        challenge.setPasswordHash("hashed-password");
        challenge.setOtpHash("hashed-otp");
        challenge.setExpiresAt(LocalDateTime.now().plusSeconds(60));
        challenge.setResendAvailableAt(LocalDateTime.now().plusSeconds(60));
        challenge.setFailedAttempts(0);
        return challenge;
    }

    private static CitizenSignupOtpRequest otpRequest(String otp) {
        CitizenSignupOtpRequest request = new CitizenSignupOtpRequest();
        request.setEmail(" Citizen@Example.com ");
        request.setOtp(otp);
        return request;
    }
}
