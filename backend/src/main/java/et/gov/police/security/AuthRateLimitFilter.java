package et.gov.police.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;

@Component
public class AuthRateLimitFilter extends OncePerRequestFilter {
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private final AuthRateLimitService rateLimitService;

    public AuthRateLimitFilter(AuthRateLimitService rateLimitService) {
        this.rateLimitService = rateLimitService;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith(request.getContextPath() + "/api/auth/")
                || request.getRequestURI().equals(request.getContextPath() + "/api/auth/health");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String path = request.getRequestURI().substring(request.getContextPath().length());
        int limit = limitFor(path);
        String key = request.getRemoteAddr() + ":" + path;
        AuthRateLimitService.Decision decision =
                rateLimitService.tryAcquire(key, limit, WINDOW);

        if (!decision.allowed()) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setHeader("Retry-After", Long.toString(decision.retryAfterSeconds()));
            response.setHeader("Cache-Control", "no-store");
            response.getWriter().write(
                    "{\"success\":false,\"message\":\"Too many requests. Please try again later.\"}");
            return;
        }
        filterChain.doFilter(request, response);
    }

    private int limitFor(String path) {
        return switch (path) {
            case "/api/auth/register", "/api/auth/register/resend", "/api/auth/forgot-password" -> 5;
            case "/api/auth/login" -> 10;
            case "/api/auth/register/verify", "/api/auth/verify-otp",
                    "/api/auth/reset-password", "/api/auth/activate-account" -> 10;
            default -> 20;
        };
    }
}
