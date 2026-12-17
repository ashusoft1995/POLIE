package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.UserPreferencesRequest;
import et.gov.police.dto.UserPreferencesResponse;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.service.UserPreferencesService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/preferences")
public class UserPreferencesController {
    private final UserPreferencesService preferencesService;

    public UserPreferencesController(UserPreferencesService preferencesService) {
        this.preferencesService = preferencesService;
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserPreferencesResponse>> getMyPreferences(
            @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(ApiResponse.ok("Preferences retrieved.", preferencesService.getFor(principal.getUser())));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserPreferencesResponse>> updateMyPreferences(
            @AuthenticationPrincipal UserDetailsImpl principal,
            @RequestBody UserPreferencesRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Preferences saved.", preferencesService.updateFor(principal.getUser(), request)));
    }
}
