package et.gov.police.security;

import et.gov.police.exception.LocationVerificationException;
import et.gov.police.model.Role;
import et.gov.police.security.UserDetailsServiceImpl.UserDetailsImpl;
import et.gov.police.service.LocationVerificationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class CitizenLocationVerificationInterceptor implements HandlerInterceptor {
    private static final String[] SUBMISSION_PATHS = {
            "/api/crime-reports",
            "/api/traffic-reports",
            "/api/missing-persons",
            "/api/nominations"
    };

    private final LocationVerificationService locationVerificationService;

    public CitizenLocationVerificationInterceptor(LocationVerificationService locationVerificationService) {
        this.locationVerificationService = locationVerificationService;
    }

    @Override
    public boolean preHandle(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler) {
        if (!"POST".equalsIgnoreCase(request.getMethod()) || !isSubmissionPath(request.getRequestURI())
                || !locationVerificationService.isEnforcementActive()) {
            return true;
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserDetailsImpl principal)
                || principal.getUser().getRole() != Role.CITIZEN) {
            return true;
        }

        String token = request.getHeader("X-Location-Verification");
        if (!locationVerificationService.isTokenValid(token, principal.getUser())) {
            throw new LocationVerificationException(
                    "Location verification is required to submit this report. Verify your device location and try again.");
        }
        return true;
    }

    private boolean isSubmissionPath(String path) {
        for (String submissionPath : SUBMISSION_PATHS) {
            if (submissionPath.equals(path)) return true;
        }
        return false;
    }
}
