package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.RolePermissionsRequest;
import et.gov.police.dto.RolePermissionsResponse;
import et.gov.police.model.Role;
import et.gov.police.service.RolePermissionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/roles")
public class RolePermissionController {
    private final RolePermissionService rolePermissionService;

    public RolePermissionController(RolePermissionService rolePermissionService) {
        this.rolePermissionService = rolePermissionService;
    }

    @GetMapping
    @PreAuthorize("hasRole('SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<List<RolePermissionsResponse>>> getRoles() {
        return ResponseEntity.ok(ApiResponse.ok("Roles retrieved.", rolePermissionService.getRoles()));
    }

    @PutMapping("/{role}/permissions")
    @PreAuthorize("hasRole('SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<RolePermissionsResponse>> updatePermissions(
            @PathVariable String role,
            @RequestBody RolePermissionsRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Role permissions saved.",
                rolePermissionService.update(Role.valueOf(role.toUpperCase(Locale.ROOT)), request)));
    }
}
