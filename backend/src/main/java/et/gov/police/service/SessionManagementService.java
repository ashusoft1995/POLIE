package et.gov.police.service;

import com.google.common.cache.CacheBuilder;
import com.google.common.cache.LoadingCache;
import com.google.common.cache.CacheLoader;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.*;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;

/**
 * Session Management Service
 * Handles:
 * - Login attempt tracking and brute force prevention
 * - Session timeout management
 * - IP-based tracking
 * - Suspicious activity detection
 */
@Service
public class SessionManagementService {

    private static final Logger logger = LoggerFactory.getLogger(SessionManagementService.class);

    // ========================================================================
    // LOGIN ATTEMPT TRACKING - PREVENT BRUTE FORCE
    // ========================================================================

    private static final int MAX_LOGIN_ATTEMPTS = 5;
    private static final long LOCKOUT_DURATION_MINUTES = 15;
    private static final long LOGIN_ATTEMPT_CACHE_MINUTES = 60;

    // Cache for tracking failed login attempts per username
    private final LoadingCache<String, Integer> failedLoginAttemptsCache = 
        CacheBuilder.newBuilder()
            .expireAfterWrite(LOGIN_ATTEMPT_CACHE_MINUTES, TimeUnit.MINUTES)
            .build(new CacheLoader<String, Integer>() {
                @Override
                public Integer load(String username) {
                    return 0;
                }
            });

    // Cache for tracking locked accounts
    private final LoadingCache<String, Long> accountLockCache = 
        CacheBuilder.newBuilder()
            .expireAfterWrite(LOCKOUT_DURATION_MINUTES, TimeUnit.MINUTES)
            .build(new CacheLoader<String, Long>() {
                @Override
                public Long load(String username) {
                    return 0L;
                }
            });

    // ========================================================================
    // IP-BASED TRACKING
    // ========================================================================

    private static final int MAX_ATTEMPTS_PER_IP = 20;
    private static final long IP_LOCKOUT_DURATION_MINUTES = 30;

    private final LoadingCache<String, Integer> ipAttemptCache = 
        CacheBuilder.newBuilder()
            .expireAfterWrite(60, TimeUnit.MINUTES)
            .build(new CacheLoader<String, Integer>() {
                @Override
                public Integer load(String ip) {
                    return 0;
                }
            });

    private final LoadingCache<String, Long> ipLockCache = 
        CacheBuilder.newBuilder()
            .expireAfterWrite(IP_LOCKOUT_DURATION_MINUTES, TimeUnit.MINUTES)
            .build(new CacheLoader<String, Long>() {
                @Override
                public Long load(String ip) {
                    return 0L;
                }
            });

    // ========================================================================
    // SESSION TIMEOUT CONFIGURATION
    // ========================================================================

    private static final int DEFAULT_SESSION_TIMEOUT_MINUTES = 30;
    private static final int ADMIN_SESSION_TIMEOUT_MINUTES = 60;
    private static final long SESSION_WARNING_BEFORE_EXPIRY_MINUTES = 5;

    // ========================================================================
    // LOGIN ATTEMPT MANAGEMENT
    // ========================================================================

    /**
     * Record successful login - clear attempts
     */
    public void recordSuccessfulLogin(String username, String ipAddress) {
        try {
            failedLoginAttemptsCache.put(username, 0);
            ipAttemptCache.put(ipAddress, 0);
            accountLockCache.invalidate(username);
            ipLockCache.invalidate(ipAddress);
            
            logger.info("Successful login for user: {} from IP: {}", username, ipAddress);
        } catch (Exception e) {
            logger.error("Error recording successful login", e);
        }
    }

    /**
     * Record failed login attempt - increment counter
     */
    public void recordFailedLoginAttempt(String username, String ipAddress) {
        try {
            int attempts = failedLoginAttemptsCache.get(username) + 1;
            failedLoginAttemptsCache.put(username, attempts);

            int ipAttempts = ipAttemptCache.get(ipAddress) + 1;
            ipAttemptCache.put(ipAddress, ipAttempts);

            logger.warn("Failed login attempt for user: {} - Attempt: {}/{}. IP: {}", 
                username, attempts, MAX_LOGIN_ATTEMPTS, ipAddress);

            // Lock account if max attempts exceeded
            if (attempts >= MAX_LOGIN_ATTEMPTS) {
                lockAccount(username);
                logger.warn("Account locked due to failed login attempts: {}", username);
            }

            // Lock IP if exceeds threshold
            if (ipAttempts >= MAX_ATTEMPTS_PER_IP) {
                lockIP(ipAddress);
                logger.warn("IP locked due to multiple failed attempts: {}", ipAddress);
            }
        } catch (Exception e) {
            logger.error("Error recording failed login attempt", e);
        }
    }

    /**
     * Check if account is locked
     */
    public boolean isAccountLocked(String username) {
        try {
            return accountLockCache.get(username) > 0;
        } catch (ExecutionException e) {
            logger.error("Error checking account lock status", e);
            return false;
        }
    }

    /**
     * Check if IP is locked
     */
    public boolean isIPLocked(String ipAddress) {
        try {
            return ipLockCache.get(ipAddress) > 0;
        } catch (ExecutionException e) {
            logger.error("Error checking IP lock status", e);
            return false;
        }
    }

    /**
     * Get remaining attempts before lockout
     */
    public int getRemainingAttempts(String username) {
        try {
            int attempts = failedLoginAttemptsCache.get(username);
            return Math.max(0, MAX_LOGIN_ATTEMPTS - attempts);
        } catch (ExecutionException e) {
            logger.error("Error getting remaining attempts", e);
            return MAX_LOGIN_ATTEMPTS;
        }
    }

    /**
     * Lock an account
     */
    private void lockAccount(String username) {
        try {
            accountLockCache.put(username, System.currentTimeMillis() + LOCKOUT_DURATION_MINUTES * 60000);
        } catch (Exception e) {
            logger.error("Error locking account", e);
        }
    }

    /**
     * Lock an IP address
     */
    private void lockIP(String ipAddress) {
        try {
            ipLockCache.put(ipAddress, System.currentTimeMillis() + IP_LOCKOUT_DURATION_MINUTES * 60000);
        } catch (Exception e) {
            logger.error("Error locking IP", e);
        }
    }

    /**
     * Unlock an account (admin operation)
     */
    public void unlockAccount(String username) {
        try {
            accountLockCache.invalidate(username);
            failedLoginAttemptsCache.put(username, 0);
            logger.info("Account unlocked: {}", username);
        } catch (Exception e) {
            logger.error("Error unlocking account", e);
        }
    }

    // ========================================================================
    // SESSION TIMEOUT MANAGEMENT
    // ========================================================================

    /**
     * Get session timeout duration in minutes based on role
     */
    public int getSessionTimeoutMinutes(String userRole) {
        if (userRole != null && userRole.equals("ADMIN")) {
            return ADMIN_SESSION_TIMEOUT_MINUTES;
        }
        return DEFAULT_SESSION_TIMEOUT_MINUTES;
    }

    /**
     * Get session timeout in milliseconds
     */
    public long getSessionTimeoutMillis(String userRole) {
        return getSessionTimeoutMinutes(userRole) * 60 * 1000L;
    }

    /**
     * Get time until session warning (in milliseconds)
     */
    public long getWarningTimeMillis(String userRole) {
        long sessionTimeout = getSessionTimeoutMillis(userRole);
        long warningTime = SESSION_WARNING_BEFORE_EXPIRY_MINUTES * 60 * 1000L;
        return sessionTimeout - warningTime;
    }

    /**
     * Calculate session expiry timestamp
     */
    public long calculateSessionExpiry(String userRole) {
        return System.currentTimeMillis() + getSessionTimeoutMillis(userRole);
    }

    // ========================================================================
    // SUSPICIOUS ACTIVITY DETECTION
    // ========================================================================

    /**
     * Detect suspicious login pattern (multiple IPs in short time)
     */
    public boolean detectSuspiciousLoginPattern(String username, String newIP, List<String> recentIPs) {
        // If more than 3 different IPs in last 30 minutes, flag as suspicious
        Set<String> uniqueIPs = new HashSet<>(recentIPs);
        return uniqueIPs.size() > 3;
    }

    /**
     * Detect unusual login time for user
     */
    public boolean isUnusualLoginTime(String username, Calendar loginTime) {
        // Flag logins between 2 AM - 5 AM as unusual
        int hour = loginTime.get(Calendar.HOUR_OF_DAY);
        return hour >= 2 && hour < 5;
    }

    // ========================================================================
    // STATISTICS & MONITORING
    // ========================================================================

    /**
     * Get login attempt statistics
     */
    public Map<String, Object> getLoginAttemptStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalFailedAttempts", failedLoginAttemptsCache.size());
        stats.put("lockedAccounts", accountLockCache.size());
        stats.put("lockedIPs", ipLockCache.size());
        return stats;
    }

    /**
     * Clear all caches (for testing/reset)
     */
    public void clearAllCaches() {
        failedLoginAttemptsCache.invalidateAll();
        accountLockCache.invalidateAll();
        ipAttemptCache.invalidateAll();
        ipLockCache.invalidateAll();
        logger.info("All login attempt caches cleared");
    }
}
