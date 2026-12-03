package et.gov.police.config;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Bucket4j;
import io.github.bucket4j.Refill;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.time.Duration;

/**
 * Rate Limiting Configuration
 * Implements token bucket algorithm for API rate limiting
 * - 100 requests per minute per user
 * - 1000 requests per minute global
 * - Admin exempt from rate limiting
 */
@Configuration
public class RateLimitingConfig implements WebMvcConfigurer {

    private static final Logger logger = LoggerFactory.getLogger(RateLimitingConfig.class);

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new RateLimitingInterceptor())
            .addPathPatterns("/api/**")
            .excludePathPatterns("/api/auth/login", "/api/auth/register"); // No rate limit on auth endpoints
    }
}

/**
 * Rate Limiting Interceptor
 * Tracks and enforces rate limits per user and globally
 */
@Component
class RateLimitingInterceptor implements HandlerInterceptor {

    private static final Logger logger = LoggerFactory.getLogger(RateLimitingInterceptor.class);

    // Per-user rate limiting: 100 requests per minute
    private static final Bandwidth USER_BANDWIDTH = 
        Bandwidth.classic(100, Refill.intervally(100, Duration.ofMinutes(1)));

    // Global rate limiting: 1000 requests per minute
    private static final Bandwidth GLOBAL_BANDWIDTH = 
        Bandwidth.classic(1000, Refill.intervally(1000, Duration.ofMinutes(1)));

    // Store buckets per user
    private final Map<String, Bucket> userBuckets = new ConcurrentHashMap<>();
    
    // Global bucket
    private final Bucket globalBucket = Bucket4j.builder()
        .addLimit(GLOBAL_BANDWIDTH)
        .build();

    private static final String RATE_LIMIT_HEADER = "X-RateLimit-Remaining";
    private static final String RATE_LIMIT_RESET_HEADER = "X-RateLimit-Reset";

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) 
            throws Exception {

        // Get user identifier (username or IP address)
        String userIdentifier = getUserIdentifier(request);

        // Skip rate limiting for admin users
        String userRole = (String) request.getAttribute("userRole");
        if ("ADMIN".equals(userRole)) {
            return true;
        }

        // Check global rate limit
        if (!globalBucket.tryConsume(1)) {
            logger.warn("Global rate limit exceeded");
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.getWriter().write("{\"error\": \"Too many requests - global limit exceeded\"}");
            return false;
        }

        // Check per-user rate limit
        Bucket userBucket = userBuckets.computeIfAbsent(userIdentifier, k -> 
            Bucket4j.builder()
                .addLimit(USER_BANDWIDTH)
                .build()
        );

        if (!userBucket.tryConsume(1)) {
            long tokensToWait = userBucket.estimateAbilityToConsume(1).getRoundedSecondsToWait();
            logger.warn("Rate limit exceeded for user: {} - Wait {} seconds", userIdentifier, tokensToWait);
            
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", String.valueOf(tokensToWait));
            response.getWriter().write(String.format(
                "{\"error\": \"Too many requests - Please try again in %d seconds\"}", 
                tokensToWait
            ));
            return false;
        }

        // Add rate limit headers to response
        long remainingTokens = userBucket.getAvailableTokens();
        response.setHeader(RATE_LIMIT_HEADER, String.valueOf(remainingTokens));
        response.setHeader(RATE_LIMIT_RESET_HEADER, String.valueOf(System.currentTimeMillis() + 60000));

        return true;
    }

    /**
     * Get unique identifier for rate limiting
     * Uses username if authenticated, otherwise uses IP address
     */
    private String getUserIdentifier(HttpServletRequest request) {
        // Try to get from JWT token or session
        String username = request.getHeader("X-Username");
        if (username != null && !username.isEmpty()) {
            return username;
        }

        // Fall back to IP address
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty()) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }
}

/**
 * Advanced Rate Limiting Configuration (Optional)
 * For more complex rate limiting scenarios
 */
@Configuration
class AdvancedRateLimitingConfig {

    /**
     * Endpoint-specific rate limiting
     * Different limits for different endpoints
     */
    public static class EndpointRateLimits {
        // Authentication endpoints: 5 requests per minute
        public static final Bandwidth AUTH_BANDWIDTH = 
            Bandwidth.classic(5, Refill.intervally(5, Duration.ofMinutes(1)));

        // Public endpoints: 100 requests per minute
        public static final Bandwidth PUBLIC_BANDWIDTH = 
            Bandwidth.classic(100, Refill.intervally(100, Duration.ofMinutes(1)));

        // Protected endpoints: 200 requests per minute
        public static final Bandwidth PROTECTED_BANDWIDTH = 
            Bandwidth.classic(200, Refill.intervally(200, Duration.ofMinutes(1)));

        // Admin endpoints: 500 requests per minute
        public static final Bandwidth ADMIN_BANDWIDTH = 
            Bandwidth.classic(500, Refill.intervally(500, Duration.ofMinutes(1)));

        // Export endpoints: 10 requests per minute (resource intensive)
        public static final Bandwidth EXPORT_BANDWIDTH = 
            Bandwidth.classic(10, Refill.intervally(10, Duration.ofMinutes(1)));
    }

    /**
     * Role-based rate limiting
     * Different limits for different user roles
     */
    public static class RoleBasedRateLimits {
        public static final Bandwidth ADMIN_LIMIT = 
            Bandwidth.classic(500, Refill.intervally(500, Duration.ofMinutes(1)));

        public static final Bandwidth OFFICER_LIMIT = 
            Bandwidth.classic(100, Refill.intervally(100, Duration.ofMinutes(1)));

        public static final Bandwidth USER_LIMIT = 
            Bandwidth.classic(50, Refill.intervally(50, Duration.ofMinutes(1)));
    }
}
