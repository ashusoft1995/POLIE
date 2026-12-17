package et.gov.police.model;

import jakarta.persistence.*;

@Entity
@Table(name = "role_permissions", uniqueConstraints = {
        @UniqueConstraint(name = "uk_role_permissions_role_code", columnNames = {"role", "permission_code"})
})
public class RolePermission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Role role;

    @Column(name = "permission_code", nullable = false, length = 80)
    private String permissionCode;

    @Column(nullable = false)
    private boolean enabled;

    protected RolePermission() {}

    public RolePermission(Role role, String permissionCode, boolean enabled) {
        this.role = role;
        this.permissionCode = permissionCode;
        this.enabled = enabled;
    }

    public Long getId() { return id; }
    public Role getRole() { return role; }
    public String getPermissionCode() { return permissionCode; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean value) { enabled = value; }
}
