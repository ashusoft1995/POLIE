package et.gov.police.service;

import et.gov.police.dto.LocationVerificationRequest;
import et.gov.police.dto.LocationVerificationResponse;
import et.gov.police.exception.BoundaryNotConfiguredException;
import et.gov.police.exception.LocationVerificationException;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.security.JwtUtil;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class LocationVerificationService {
    public static final String OUTSIDE_CITY_MESSAGE =
            "Location verification failed. You must be physically within Hossana City to access this service.";

    private final HossanaBoundaryValidator boundaryValidator;
    private final JwtUtil jwtUtil;
    private final double maximumAccuracyMeters;
    private final long tokenTtlSeconds;
    private final long maximumGpsAgeMillis;

    public LocationVerificationService(
            HossanaBoundaryValidator boundaryValidator,
            JwtUtil jwtUtil,
            @Value("${app.location.max-accuracy-meters:100}") double maximumAccuracyMeters,
            @Value("${app.location.verification-ttl-seconds:120}") long tokenTtlSeconds,
            @Value("${app.location.max-gps-age-seconds:30}") long maximumGpsAgeSeconds) {
        this.boundaryValidator = boundaryValidator;
        this.jwtUtil = jwtUtil;
        this.maximumAccuracyMeters = maximumAccuracyMeters;
        this.tokenTtlSeconds = tokenTtlSeconds;
        this.maximumGpsAgeMillis = maximumGpsAgeSeconds * 1000;
    }

    public boolean isEnforcementActive() {
        return boundaryValidator.isConfigured();
    }

    public LocationVerificationResponse verify(User user, LocationVerificationRequest request) {
        requireCitizen(user);
        if (!isEnforcementActive()) {
            throw new BoundaryNotConfiguredException(
                    "Hossana City boundary data is not configured; location verification is not active.");
        }
        validatePosition(request);
        if (!boundaryValidator.contains(request.longitude(), request.latitude())) {
            throw new LocationVerificationException(OUTSIDE_CITY_MESSAGE);
        }

        String token = jwtUtil.generateLocationVerificationToken(
                user.getUsername(), user.getId(), request.latitude(), request.longitude(),
                request.accuracy(), request.timestamp(), tokenTtlSeconds);
        return new LocationVerificationResponse(
                token, Instant.now().plusSeconds(tokenTtlSeconds));
    }

    public boolean isTokenValid(String token, User user) {
        if (token == null || token.isBlank() || !isEnforcementActive() || user == null) return false;
        try {
            Claims claims = jwtUtil.readClaims(token);
            if (!"location_verification".equals(claims.get("type", String.class))
                    || !user.getUsername().equals(claims.getSubject())
                    || !String.valueOf(user.getId()).equals(String.valueOf(claims.get("userId")))) {
                return false;
            }
            double latitude = numberClaim(claims, "latitude").doubleValue();
            double longitude = numberClaim(claims, "longitude").doubleValue();
            double accuracy = numberClaim(claims, "accuracy").doubleValue();
            long timestamp = numberClaim(claims, "gpsTimestamp").longValue();
            if (accuracy <= 0 || accuracy > maximumAccuracyMeters) return false;
            validateTimestamp(timestamp);
            return boundaryValidator.contains(longitude, latitude);
        } catch (JwtException | IllegalArgumentException | LocationVerificationException e) {
            return false;
        }
    }

    private void validatePosition(LocationVerificationRequest request) {
        if (request == null
                || !Double.isFinite(request.latitude()) || request.latitude() < -90 || request.latitude() > 90
                || !Double.isFinite(request.longitude()) || request.longitude() < -180 || request.longitude() > 180) {
            throw new LocationVerificationException(
                    "Location verification could not be completed. Check your device location and try again.");
        }
        if (!Double.isFinite(request.accuracy()) || request.accuracy() <= 0
                || request.accuracy() > maximumAccuracyMeters) {
            throw new LocationVerificationException(
                    "Your device location is not accurate enough. Move to a place with a clearer GPS signal and try again. Contact Hossana City Police through its official support channel for manual review; call 911 for emergencies.");
        }
        validateTimestamp(request.timestamp());
    }

    private void validateTimestamp(long timestamp) {
        long age = System.currentTimeMillis() - timestamp;
        if (timestamp <= 0 || age > maximumGpsAgeMillis || age < -5_000) {
            throw new LocationVerificationException(
                    "Your device location is outdated. Refresh your location and try again. Contact Hossana City Police through its official support channel for manual review; call 911 for emergencies.");
        }
    }

    private static Number numberClaim(Claims claims, String key) {
        Object value = claims.get(key);
        if (!(value instanceof Number number)) {
            throw new IllegalArgumentException("Invalid location token.");
        }
        return number;
    }

    private static void requireCitizen(User user) {
        if (user == null || user.getRole() != Role.CITIZEN) {
            throw new LocationVerificationException("Only a signed-in citizen can verify a location.");
        }
    }
}
