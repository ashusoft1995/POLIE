package et.gov.police.dto;

import java.util.Set;

public record RolePermissionsRequest(Set<String> permissions) {
}
