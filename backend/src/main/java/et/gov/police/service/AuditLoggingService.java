package et.gov.police.service;

import et.gov.police.dto.AuditLogResponse;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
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

    @Autowired
    private UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public Map<String, Object> accountSnapshot(User user) {
        Map<String, Object> snapshot = new LinkedHashMap<>();
        snapshot.put("username", user.getUsername());
        snapshot.put("email", user.getEmail());
        snapshot.put("fullName", user.getFullName());
        snapshot.put("role", user.getRole().name());
        snapshot.put("badge", user.getBadge());
        snapshot.put("rank", user.getRank());
        snapshot.put("enabled", user.isEnabled());
        snapshot.put("accountActivated", user.isAccountActivated());
        snapshot.put("archived", user.isArchived());
        return snapshot;
    }

    @Transactional
    public void recordAccountChange(
            String action, Long userId, Map<String, Object> before, Map<String, Object> after) {
        if (!action.startsWith("ACCOUNT_") || userId == null || after == null) {
            throw new IllegalArgumentException("A valid reversible account change is required.");
        }

        auditLogRepository.findByEntityTypeAndActionStartingWithOrderByIdDesc("USER", "ACCOUNT_")
                .stream()
                .filter(log -> log.isUndone() && log.isRedoAvailable())
                .forEach(log -> {
                    log.setRedoAvailable(false);
                    auditLogRepository.save(log);
                });

        Map<String, Object> details = new LinkedHashMap<>();
        details.put("before", before);
        details.put("after", after);

        AuditLog log = new AuditLog();
        log.setAction(action);
        log.setEntityType("USER");
        log.setEntityId(String.valueOf(userId));
        log.setUsername(getCurrentUsername());
        log.setIpAddress(getClientIpAddress());
        log.setDetails(writeJson(details));
        log.setSuccess(true);
        log.setTimestamp(LocalDateTime.now());
        log.setUserAgent(request.getHeader("User-Agent"));
        auditLogRepository.save(log);
    }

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

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getRecentAuditLogs(int limit) {
        List<AuditLog> accountChanges = auditLogRepository
                .findByEntityTypeAndActionStartingWithOrderByIdDesc("USER", "ACCOUNT_");
        Long latestActiveId = accountChanges.stream()
                .filter(log -> !log.isUndone())
                .map(AuditLog::getId)
                .findFirst()
                .orElse(null);
        Long firstRedoId = accountChanges.stream()
                .filter(log -> log.isUndone() && log.isRedoAvailable())
                .map(AuditLog::getId)
                .reduce((first, next) -> next)
                .orElse(null);

        List<AuditLog> visibleLogs = new ArrayList<>(auditLogRepository.findAll(org.springframework.data.domain.PageRequest.of(
                        0,
                        limit,
                        org.springframework.data.domain.Sort.by(
                                org.springframework.data.domain.Sort.Direction.DESC, "timestamp"))).getContent());
        Set<Long> visibleIds = new HashSet<>();
        visibleLogs.forEach(log -> visibleIds.add(log.getId()));
        for (Long actionId : java.util.stream.Stream.of(latestActiveId, firstRedoId)
                .filter(Objects::nonNull)
                .toList()) {
            if (!visibleIds.contains(actionId)) {
                auditLogRepository.findById(actionId).ifPresent(visibleLogs::add);
            }
        }

        return visibleLogs.stream()
                .sorted(Comparator.comparing(AuditLog::getTimestamp).reversed())
                .map(log -> new AuditLogResponse(
                        log.getId(),
                        log.getAction(),
                        log.getEntityType(),
                        log.getEntityId(),
                        log.getUsername(),
                        log.isSuccess(),
                        log.getTimestamp(),
                        log.getAction().startsWith("ACCOUNT_")
                                && !log.isUndone()
                                && log.getId().equals(latestActiveId),
                        log.getAction().startsWith("ACCOUNT_")
                                && log.isUndone()
                                && log.isRedoAvailable()
                                && log.getId().equals(firstRedoId)))
                .toList();
    }

    @Transactional
    public void undoAccountChange(Long auditId) {
        AuditLog log = getReversibleAccountLog(auditId);
        if (log.isUndone() || !isLatestActiveChange(log)) {
            throw new ValidationException("Only the latest active account change can be undone.");
        }
        JsonNode details = readJson(log.getDetails());
        JsonNode before = details.get("before");
        JsonNode after = details.get("after");
        User user = getAccountForChange(log);
        if (!matchesSnapshot(user, after)) {
            throw new ValidationException("This account changed since the activity was recorded; undo was cancelled.");
        }
        if (before == null || before.isNull()) {
            user.setArchived(true);
            user.setEnabled(false);
        } else {
            applySnapshot(user, before);
        }
        userRepository.save(user);
        log.setUndone(true);
        log.setRedoAvailable(true);
        auditLogRepository.save(log);
        recordAccountHistoryEvent("UNDO_ACCOUNT_CHANGE", log.getEntityId(), auditId);
    }

    @Transactional
    public void redoAccountChange(Long auditId) {
        AuditLog log = getReversibleAccountLog(auditId);
        if (!log.isUndone() || !log.isRedoAvailable() || !isFirstRedoChange(log)) {
            throw new ValidationException("Only the next available undone account change can be redone.");
        }
        JsonNode details = readJson(log.getDetails());
        JsonNode before = details.get("before");
        JsonNode after = details.get("after");
        User user = getAccountForChange(log);
        if (before == null || before.isNull()) {
            if (!user.isArchived()) {
                throw new ValidationException("This account changed since the activity was recorded; redo was cancelled.");
            }
        } else if (!matchesSnapshot(user, before)) {
            throw new ValidationException("This account changed since the activity was recorded; redo was cancelled.");
        }
        applySnapshot(user, after);
        userRepository.save(user);
        log.setUndone(false);
        log.setRedoAvailable(true);
        auditLogRepository.save(log);
        recordAccountHistoryEvent("REDO_ACCOUNT_CHANGE", log.getEntityId(), auditId);
    }

    private void recordAccountHistoryEvent(String action, String userId, Long auditId) {
        AuditLog event = new AuditLog();
        event.setAction(action);
        event.setEntityType("USER");
        event.setEntityId(userId);
        event.setUsername(getCurrentUsername());
        event.setIpAddress(getClientIpAddress());
        event.setDetails(writeJson(Map.of("activityId", auditId)));
        event.setSuccess(true);
        event.setTimestamp(LocalDateTime.now());
        event.setUserAgent(request.getHeader("User-Agent"));
        auditLogRepository.save(event);
    }

    private AuditLog getReversibleAccountLog(Long auditId) {
        AuditLog log = auditLogRepository.findById(auditId)
                .orElseThrow(() -> new ResourceNotFoundException("Activity record not found."));
        if (!"USER".equals(log.getEntityType()) || !log.getAction().startsWith("ACCOUNT_")) {
            throw new ValidationException("This activity does not support undo or redo.");
        }
        return log;
    }

    private User getAccountForChange(AuditLog log) {
        try {
            return userRepository.findById(Long.valueOf(log.getEntityId()))
                    .orElseThrow(() -> new ResourceNotFoundException("Account for this activity was not found."));
        } catch (NumberFormatException e) {
            throw new ValidationException("This activity has an invalid account reference.");
        }
    }

    private boolean isLatestActiveChange(AuditLog target) {
        return auditLogRepository.findByEntityTypeAndActionStartingWithOrderByIdDesc("USER", "ACCOUNT_")
                .stream()
                .filter(log -> !log.isUndone())
                .map(AuditLog::getId)
                .findFirst()
                .filter(target.getId()::equals)
                .isPresent();
    }

    private boolean isFirstRedoChange(AuditLog target) {
        return auditLogRepository.findByEntityTypeAndActionStartingWithOrderByIdDesc("USER", "ACCOUNT_")
                .stream()
                .filter(log -> log.isUndone() && log.isRedoAvailable())
                .map(AuditLog::getId)
                .reduce((first, next) -> next)
                .filter(target.getId()::equals)
                .isPresent();
    }

    private boolean matchesSnapshot(User user, JsonNode expected) {
        return expected != null && !expected.isNull()
                && objectMapper.valueToTree(accountSnapshot(user)).equals(expected);
    }

    private void applySnapshot(User user, JsonNode snapshot) {
        user.setUsername(snapshot.path("username").asText());
        user.setEmail(snapshot.path("email").asText());
        user.setFullName(snapshot.path("fullName").asText(null));
        user.setRole(Role.valueOf(snapshot.path("role").asText()));
        user.setBadge(snapshot.path("badge").asText(null));
        user.setRank(snapshot.path("rank").asText(null));
        user.setEnabled(snapshot.path("enabled").asBoolean());
        user.setAccountActivated(snapshot.path("accountActivated").asBoolean());
        user.setArchived(snapshot.path("archived").asBoolean());
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception e) {
            throw new IllegalStateException("Could not save reversible account activity.", e);
        }
    }

    private JsonNode readJson(String value) {
        try {
            return objectMapper.readTree(value);
        } catch (Exception e) {
            throw new ValidationException("This activity does not contain valid undo data.");
        }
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

    @jakarta.persistence.Column(nullable = false, columnDefinition = "boolean not null default false")
    private boolean undone;

    @jakarta.persistence.Column(nullable = false, columnDefinition = "boolean not null default true")
    private boolean redoAvailable = true;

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

    public boolean isUndone() { return undone; }
    public void setUndone(boolean undone) { this.undone = undone; }

    public boolean isRedoAvailable() { return redoAvailable; }
    public void setRedoAvailable(boolean redoAvailable) { this.redoAvailable = redoAvailable; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

    public String getUserAgent() { return userAgent; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
}

/**
 * Audit Log Repository
 */

interface AuditLogRepository extends org.springframework.data.jpa.repository.JpaRepository<AuditLog, Long> {
    List<AuditLog> findByEntityTypeAndActionStartingWithOrderByIdDesc(String entityType, String actionPrefix);

    List<AuditLog> findByUsernameOrderByTimestampDesc(String username, 
        org.springframework.data.domain.Pageable pageable);

    List<AuditLog> findByEntityTypeAndEntityIdOrderByTimestampDesc(String entityType, String entityId);

    List<AuditLog> findByTimestampBetweenOrderByTimestampDesc(LocalDateTime startDate, LocalDateTime endDate);

    List<AuditLog> findByActionAndTimestampAfterOrderByTimestampDesc(String action, LocalDateTime timestamp);

    int deleteByTimestampBefore(LocalDateTime timestamp);
}
