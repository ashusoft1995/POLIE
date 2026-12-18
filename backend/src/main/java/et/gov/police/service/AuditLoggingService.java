package et.gov.police.service;

import et.gov.police.dto.AuditLogResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import java.util.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.context.SecurityContextHolder;

/**
 * Audit Logging Service
 * Tracks all user actions for compliance and security
 * Logs: CRUD operations, login/logout, permission changes, data access
 */
@Service
public class AuditLoggingService {

    private static final Logger logger = LoggerFactory.getLogger(AuditLoggingService.class);

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private HttpServletRequest request;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Log an action
     */
    public void logAction(String action, String entityType, String entityId, 
                         String details, boolean success) {
        try {
            String username = getCurrentUsername();
            String ipAddress = getClientIpAddress();

            AuditLog auditLog = new AuditLog();
            auditLog.setAction(action);
            auditLog.setEntityType(entityType);
            auditLog.setEntityId(entityId);
            auditLog.setUsername(username);
            auditLog.setIpAddress(ipAddress);
            auditLog.setDetails(details);
            auditLog.setSuccess(success);
            auditLog.setTimestamp(LocalDateTime.now());
            auditLog.setUserAgent(request.getHeader("User-Agent"));

            auditLogRepository.save(auditLog);

            logger.info("AUDIT: {} by {} on {} - {}", action, username, entityType, details);
        } catch (Exception e) {
            logger.error("Error logging audit action", e);
        }
    }

    /**
     * Log CREATE operation
     */
    public void logCreate(String entityType, String entityId, Object data) {
        try {
            String details = objectMapper.writeValueAsString(data);
            logAction("CREATE", entityType, entityId, details, true);
        } catch (Exception e) {
            logger.error("Error logging CREATE action", e);
        }
    }

    /**
     * Log READ operation
     */
    public void logRead(String entityType, String entityId) {
        logAction("READ", entityType, entityId, "Data accessed", true);
    }

    /**
     * Log UPDATE operation
     */
    public void logUpdate(String entityType, String entityId, Object oldData, Object newData) {
        try {
            Map<String, Object> changes = new HashMap<>();
            changes.put("old", oldData);
            changes.put("new", newData);

            String details = objectMapper.writeValueAsString(changes);
            logAction("UPDATE", entityType, entityId, details, true);
        } catch (Exception e) {
            logger.error("Error logging UPDATE action", e);
        }
    }

    /**
     * Log DELETE operation
     */
    public void logDelete(String entityType, String entityId, Object data) {
        try {
            String details = objectMapper.writeValueAsString(data);
            logAction("DELETE", entityType, entityId, details, true);
        } catch (Exception e) {
            logger.error("Error logging DELETE action", e);
        }
    }

    /**
     * Log LOGIN operation
     */
    public void logLogin(String username, boolean success) {
        String ipAddress = getClientIpAddress();
        String status = success ? "LOGIN_SUCCESS" : "LOGIN_FAILED";

        try {
            AuditLog auditLog = new AuditLog();
            auditLog.setAction(status);
            auditLog.setEntityType("USER");
            auditLog.setEntityId(username);
            auditLog.setUsername(username);
            auditLog.setIpAddress(ipAddress);
            auditLog.setDetails("User login attempt");
            auditLog.setSuccess(success);
            auditLog.setTimestamp(LocalDateTime.now());
            auditLog.setUserAgent(request.getHeader("User-Agent"));

            auditLogRepository.save(auditLog);

            if (success) {
                logger.info("AUDIT: User {} logged in from IP {}", username, ipAddress);
            } else {
                logger.warn("AUDIT: Failed login attempt for user {} from IP {}", username, ipAddress);
            }
        } catch (Exception e) {
            logger.error("Error logging login action", e);
        }
    }

    /**
     * Log LOGOUT operation
     */
    public void logLogout(String username) {
        logAction("LOGOUT", "USER", username, "User logged out", true);
        logger.info("AUDIT: User {} logged out", username);
    }

    /**
     * Log PERMISSION_CHANGE operation
     */
    public void logPermissionChange(String username, String previousRole, String newRole) {
        Map<String, String> details = new HashMap<>();
        details.put("previousRole", previousRole);
        details.put("newRole", newRole);

        try {
            String detailsStr = objectMapper.writeValueAsString(details);
            logAction("PERMISSION_CHANGE", "USER", username, detailsStr, true);
        } catch (Exception e) {
            logger.error("Error logging permission change", e);
        }
    }

    /**
     * Log EXPORT operation
     */
    public void logExport(String entityType, String format, int recordCount) {
        Map<String, Object> details = new HashMap<>();
        details.put("format", format);
        details.put("recordCount", recordCount);

        try {
            String detailsStr = objectMapper.writeValueAsString(details);
            logAction("EXPORT", entityType, null, detailsStr, true);
        } catch (Exception e) {
            logger.error("Error logging export action", e);
        }
    }

    /**
     * Log FAILED_ACTION for error tracking
     */
    public void logFailedAction(String action, String entityType, String entityId, String error) {
        logAction(action, entityType, entityId, "Error: " + error, false);
    }

    /**
     * Get audit logs for a user
     */
    public List<AuditLog> getUserAuditLogs(String username, int limit) {
        return auditLogRepository.findByUsernameOrderByTimestampDesc(username, 
            org.springframework.data.domain.PageRequest.of(0, limit));
    }

    public List<AuditLogResponse> getRecentAuditLogs(int limit) {
        return auditLogRepository.findAll(org.springframework.data.domain.PageRequest.of(
                        0,
                        limit,
                        org.springframework.data.domain.Sort.by(
                                org.springframework.data.domain.Sort.Direction.DESC, "timestamp")))
                .stream()
                .map(log -> new AuditLogResponse(
                        log.getId(),
                        log.getAction(),
                        log.getEntityType(),
                        log.getEntityId(),
                        log.getUsername(),
                        log.isSuccess(),
                        log.getTimestamp()))
                .toList();
    }

    /**
     * Get audit logs for entity
     */
    public List<AuditLog> getEntityAuditLogs(String entityType, String entityId) {
        return auditLogRepository.findByEntityTypeAndEntityIdOrderByTimestampDesc(
            entityType, entityId);
    }

    /**
     * Get audit logs by date range
     */
    public List<AuditLog> getAuditLogsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return auditLogRepository.findByTimestampBetweenOrderByTimestampDesc(startDate, endDate);
    }

    /**
     * Get failed login attempts
     */
    public List<AuditLog> getFailedLoginAttempts(int hours) {
        LocalDateTime since = LocalDateTime.now().minusHours(hours);
        return auditLogRepository.findByActionAndTimestampAfterOrderByTimestampDesc(
            "LOGIN_FAILED", since);
    }

    /**
     * Clean up old audit logs (retention policy: 1 year)
     */
    public void cleanupOldAuditLogs(int daysToKeep) {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(daysToKeep);
        int deleted = auditLogRepository.deleteByTimestampBefore(cutoffDate);
        logger.info("Deleted {} old audit logs (before {})", deleted, cutoffDate);
    }

    /**
     * Get current username
     */
    private String getCurrentUsername() {
        try {
            var authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated()) {
                return authentication.getName();
            }
        } catch (Exception e) {
            logger.warn("Could not get current username", e);
        }
        return "ANONYMOUS";
    }

    /**
     * Get client IP address
     * Handles proxies and load balancers
     */
    private String getClientIpAddress() {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        // Handle multiple IPs (get first one)
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
}

/**
 * Audit Log Entity
 */
@jakarta.persistence.Entity
@jakarta.persistence.Table(name = "audit_logs")
class AuditLog {
    @jakarta.persistence.Id
    @jakarta.persistence.GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    private Long id;

    @jakarta.persistence.Column(nullable = false)
    private String action;

    @jakarta.persistence.Column(nullable = false)
    private String entityType;

    private String entityId;

    @jakarta.persistence.Column(nullable = false)
    private String username;

    @jakarta.persistence.Column(nullable = false)
    private String ipAddress;

    @jakarta.persistence.Column(columnDefinition = "TEXT")
    private String details;

    @jakarta.persistence.Column(nullable = false)
    private boolean success;

    @jakarta.persistence.Column(nullable = false)
    private LocalDateTime timestamp;

    private String userAgent;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getEntityType() { return entityType; }
    public void setEntityType(String entityType) { this.entityType = entityType; }

    public String getEntityId() { return entityId; }
    public void setEntityId(String entityId) { this.entityId = entityId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

    public String getUserAgent() { return userAgent; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
}

/**
 * Audit Log Repository
 */

interface AuditLogRepository extends org.springframework.data.jpa.repository.JpaRepository<AuditLog, Long> {
    List<AuditLog> findByUsernameOrderByTimestampDesc(String username, 
        org.springframework.data.domain.Pageable pageable);

    List<AuditLog> findByEntityTypeAndEntityIdOrderByTimestampDesc(String entityType, String entityId);

    List<AuditLog> findByTimestampBetweenOrderByTimestampDesc(LocalDateTime startDate, LocalDateTime endDate);

    List<AuditLog> findByActionAndTimestampAfterOrderByTimestampDesc(String action, LocalDateTime timestamp);

    int deleteByTimestampBefore(LocalDateTime timestamp);
}
