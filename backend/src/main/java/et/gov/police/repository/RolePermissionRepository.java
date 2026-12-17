package et.gov.police.repository;

import et.gov.police.model.Role;
import et.gov.police.model.RolePermission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RolePermissionRepository extends JpaRepository<RolePermission, Long> {
    List<RolePermission> findAllByOrderByRoleAscPermissionCodeAsc();
    List<RolePermission> findByRoleOrderByPermissionCodeAsc(Role role);
    Optional<RolePermission> findByRoleAndPermissionCode(Role role, String permissionCode);
}
