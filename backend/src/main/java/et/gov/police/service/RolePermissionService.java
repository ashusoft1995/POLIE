package et.gov.police.service;

import et.gov.police.dto.RolePermissionsRequest;
import et.gov.police.dto.RolePermissionsResponse;
import et.gov.police.dto.RolePermissionsResponse.PermissionDefinition;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Role;
import et.gov.police.model.RolePermission;
import et.gov.police.repository.RolePermissionRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@Transactional
public class RolePermissionService {
    private static final List<Role> MANAGED_ROLES = List.of(
            Role.POLICE_HEAD, Role.DETECTIVE, Role.PREVENTIVE,
            Role.TRAFFIC, Role.HR, Role.SYSTEM_ADMIN);
    private static final List<PermissionDefinition> PERMISSIONS = List.of(
            new PermissionDefinition("DASHBOARD", "View dashboard"),
            new PermissionDefinition("USERS", "Manage user accounts"),
            new PermissionDefinition("ROLES", "Manage role permissions"),
            new PermissionDefinition("EMPLOYEES", "Manage employee records"),
            new PermissionDefinition("CASES", "Manage investigations"),
            new PermissionDefinition("CRIME_REPORTS", "Review crime reports"),
            new PermissionDefinition("CRIMINAL_RECORDS", "Manage criminal records"),
            new PermissionDefinition("EVIDENCE", "Manage case evidence"),
            new PermissionDefinition("TRAFFIC_REPORTS", "Manage traffic reports"),
            new PermissionDefinition("MISSING_PERSONS", "Manage missing-person reports"),
            new PermissionDefinition("NOMINATIONS", "Review officer nominations"),
            new PermissionDefinition("COURT_REFERRALS", "Review court referrals"),
            new PermissionDefinition("LEAVE", "Manage leave requests"),
            new PermissionDefinition("PAYROLL", "Manage payroll"),
            new PermissionDefinition("AUDIT_LOGS", "View audit logs"),
            new PermissionDefinition("PROFILE", "Manage own profile"),
            new PermissionDefinition("PREFERENCES", "Manage own preferences"));

    private final RolePermissionRepository permissionRepository;
    private final UserRepository userRepository;

    public RolePermissionService(RolePermissionRepository permissionRepository, UserRepository userRepository) {
        this.permissionRepository = permissionRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<RolePermissionsResponse> getRoles() {
        return MANAGED_ROLES.stream().map(this::toResponse).toList();
    }

    public RolePermissionsResponse update(Role role, RolePermissionsRequest request) {
        if (!MANAGED_ROLES.contains(role)) {
            throw new ValidationException("Only the six built-in staff roles can be configured.");
        }
        Set<String> requested = request == null || request.permissions() == null
                ? Set.of()
                : request.permissions().stream().map(code -> code.trim().toUpperCase(Locale.ROOT)).collect(java.util.stream.Collectors.toSet());
        Set<String> available = PERMISSIONS.stream().map(PermissionDefinition::code)
                .collect(java.util.stream.Collectors.toSet());
        if (!available.containsAll(requested)) {
            throw new ValidationException("One or more permission codes are not supported.");
        }

        List<RolePermission> existing = permissionRepository.findByRoleOrderByPermissionCodeAsc(role);
        Set<String> existingCodes = existing.stream().map(RolePermission::getPermissionCode)
                .collect(java.util.stream.Collectors.toSet());
        for (RolePermission permission : existing) {
            permission.setEnabled(requested.contains(permission.getPermissionCode()));
        }
        for (String code : available) {
            if (!existingCodes.contains(code)) {
                permissionRepository.save(new RolePermission(role, code, requested.contains(code)));
            }
        }
        permissionRepository.saveAll(existing);
        return toResponse(role);
    }

    public void seedDefaults() {
        for (Role role : MANAGED_ROLES) {
            Set<String> defaults = defaultPermissions(role);
            Set<String> existing = permissionRepository.findByRoleOrderByPermissionCodeAsc(role).stream()
                    .map(RolePermission::getPermissionCode).collect(java.util.stream.Collectors.toSet());
            for (PermissionDefinition permission : PERMISSIONS) {
                if (!existing.contains(permission.code())) {
                    permissionRepository.save(new RolePermission(
                            role, permission.code(), defaults.contains(permission.code())));
                }
            }
        }
    }

    private RolePermissionsResponse toResponse(Role role) {
        Set<String> enabled = permissionRepository.findByRoleOrderByPermissionCodeAsc(role).stream()
                .filter(RolePermission::isEnabled)
                .map(RolePermission::getPermissionCode)
                .collect(java.util.stream.Collectors.toSet());
        String label = role.name().toLowerCase(Locale.ROOT).replace('_', ' ');
        return new RolePermissionsResponse(
                role.name(),
                toTitle(label),
                userRepository.countByRole(role),
                PERMISSIONS.stream().map(PermissionDefinition::code).filter(enabled::contains).toList(),
                PERMISSIONS);
    }

    private Set<String> defaultPermissions(Role role) {
        return switch (role) {
            case POLICE_HEAD -> Set.copyOf(PERMISSIONS.stream()
                    .filter(permission -> !Set.of("PROFILE", "PREFERENCES", "ROLES").contains(permission.code()))
                    .map(PermissionDefinition::code).toList());
            case DETECTIVE -> Set.of("DASHBOARD", "CASES", "CRIME_REPORTS", "EVIDENCE",
                    "NOMINATIONS", "COURT_REFERRALS", "PROFILE", "PREFERENCES");
            case PREVENTIVE -> Set.of("DASHBOARD", "CRIME_REPORTS", "CRIMINAL_RECORDS",
                    "MISSING_PERSONS", "NOMINATIONS", "PROFILE", "PREFERENCES");
            case TRAFFIC -> Set.of("DASHBOARD", "TRAFFIC_REPORTS", "PROFILE", "PREFERENCES");
            case HR -> Set.of("DASHBOARD", "EMPLOYEES", "LEAVE", "PAYROLL", "PROFILE", "PREFERENCES");
            case SYSTEM_ADMIN -> Set.copyOf(PERMISSIONS.stream()
                    .map(PermissionDefinition::code).toList());
            case CITIZEN -> EnumSet.noneOf(Role.class).stream().map(Enum::name)
                    .collect(java.util.stream.Collectors.toSet());
        };
    }

    private String toTitle(String label) {
        return java.util.Arrays.stream(label.split(" "))
                .map(word -> Character.toUpperCase(word.charAt(0)) + word.substring(1))
                .collect(java.util.stream.Collectors.joining(" "));
    }
}
