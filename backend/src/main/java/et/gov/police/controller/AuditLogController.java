package et.gov.police.controller;

import et.gov.police.dto.ApiResponse;
import et.gov.police.dto.AuditLogResponse;
import et.gov.police.service.AuditLoggingService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
@CrossOrigin(origins = "*")
public class AuditLogController {
    private final AuditLoggingService auditLoggingService;

    public AuditLogController(AuditLoggingService auditLoggingService) {
        this.auditLoggingService = auditLoggingService;
    }

    @GetMapping
    @PreAuthorize("hasRole('SYSTEM_ADMIN')")
    public ApiResponse<List<AuditLogResponse>> getRecentAuditLogs() {
        return ApiResponse.ok("Audit logs retrieved successfully.", auditLoggingService.getRecentAuditLogs(100));
    }
}
