package et.gov.police.controller;

import et.gov.police.dto.*;
import et.gov.police.exception.RegistrationEmailException;
import et.gov.police.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        ApiResponse<LoginResponse> response = authService.login(request);
        return ResponseEntity.status(response.isSuccess() ? 200 : 401).body(response);
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> registerCitizen(
            @RequestBody CitizenRegistrationRequest request) {
        try {
            authService.startCitizenRegistration(request);
            return ResponseEntity.ok(ApiResponse.success(
                    "Verification code sent to your email.", Map.of("resendAfterSeconds", 60)));
        } catch (RegistrationEmailException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.<Map<String, Integer>>error(e.getMessage()));
        }
    }

    @PostMapping("/register/verify")
    public ResponseEntity<ApiResponse<Void>> verifyCitizenRegistration(
            @RequestBody CitizenSignupOtpRequest request) {
        ApiResponse<Void> response = authService.verifyCitizenRegistration(request);
        return ResponseEntity.status(response.isSuccess() ? HttpStatus.CREATED : HttpStatus.BAD_REQUEST)
                .body(response);
    }

    @PostMapping("/register/resend")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> resendCitizenRegistrationOtp(
            @RequestBody CitizenSignupOtpRequest request) {
        try {
            authService.resendCitizenRegistrationOtp(request);
            return ResponseEntity.ok(ApiResponse.success(
                    "A new verification code was sent.", Map.of("resendAfterSeconds", 60)));
        } catch (RegistrationEmailException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.<Map<String, Integer>>error(e.getMessage()));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return ResponseEntity.ok(authService.forgotPassword(request));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<Void>> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        ApiResponse<Void> response = authService.verifyOtp(request);
        return ResponseEntity.status(response.isSuccess() ? 200 : 400).body(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        ApiResponse<Void> response = authService.resetPassword(request);
        return ResponseEntity.status(response.isSuccess() ? 200 : 400).body(response);
    }

    @PostMapping("/activate-account")
    public ResponseEntity<ApiResponse<Void>> activateOfficerAccount(
            @RequestBody ActivateAccountRequest request) {
        ApiResponse<Void> response = authService.activateOfficerAccount(request);
        return ResponseEntity.status(response.isSuccess() ? 200 : 400).body(response);
    }

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<String>> health() {
        return ResponseEntity.ok(ApiResponse.ok("Hossana Police Backend is running", "UP"));
    }
}
