package et.gov.police.dto;

import java.time.LocalDateTime;

public record AuditLogResponse(
        Long id,
        String action,
        String entityType,
        String entityId,
        String username,
        boolean success,
        LocalDateTime timestamp,
        boolean canUndo,
        boolean canRedo) {
}
