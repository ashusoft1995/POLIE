package et.gov.police.config;

import et.gov.police.service.RolePermissionService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class RolePermissionSeeder implements ApplicationRunner {
    private final RolePermissionService rolePermissionService;

    public RolePermissionSeeder(RolePermissionService rolePermissionService) {
        this.rolePermissionService = rolePermissionService;
    }

    @Override
    public void run(ApplicationArguments args) {
        rolePermissionService.seedDefaults();
    }
}
