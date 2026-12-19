package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.LocationVerificationRequest;
import et.gov.police.dto.LocationVerificationResponse;
import et.gov.police.model.User;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.service.LocationVerificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/location-verification")
public class LocationVerificationController {
    private final LocationVerificationService locationVerificationService;

    public LocationVerificationController(LocationVerificationService locationVerificationService) {
        this.locationVerificationService = locationVerificationService;
    }

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<LocationVerificationResponse>> verify(
            @RequestBody LocationVerificationRequest request,
            @AuthenticationPrincipal UserDetailsImpl principal) {
        User user = principal == null ? null : principal.getUser();
        return ResponseEntity.ok(ApiResponse.success(
                "Device location verified.", locationVerificationService.verify(user, request)));
    }
}
