package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.UserAvatarRequest;
import et.gov.police.dto.UserProfileRequest;
import et.gov.police.dto.UserProfileResponse;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.exception.ValidationException;
import et.gov.police.service.UserProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class UserProfileController {
    private final UserProfileService profileService;

    public UserProfileController(UserProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getMyProfile(
            @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(ApiResponse.ok("Profile retrieved.", profileService.getProfile(principal.getUser().getId())));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateMyProfile(
            @AuthenticationPrincipal UserDetailsImpl principal,
            @RequestBody UserProfileRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Profile updated.", profileService.updateProfile(principal.getUser().getId(), request)));
    }

    @PutMapping("/me/avatar")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateMyAvatar(
            @AuthenticationPrincipal UserDetailsImpl principal,
            @RequestBody UserAvatarRequest request) {
        if (request == null) {
            throw new ValidationException("Profile photo data is required.");
        }
        return ResponseEntity.ok(ApiResponse.ok(
                "Profile photo updated.",
                profileService.updateAvatar(principal.getUser().getId(), request.avatarDataUrl())));
    }
}
