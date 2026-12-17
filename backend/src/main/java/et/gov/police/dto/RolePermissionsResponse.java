package et.gov.police.dto;

import java.util.List;

public record RolePermissionsResponse(
        String role,
        String name,
        long users,
        List<String> permissions,
        List<PermissionDefinition> availablePermissions) {

    public record PermissionDefinition(String code, String label) {}
}
