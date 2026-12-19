package et.gov.police.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Date;
import java.util.UUID;

@Component
public class JwtUtil {

    @Value("${app.jwt.secret}")
    private String secret;

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;

    @Value("${app.jwt.refresh-expiration-ms}")
    private long refreshExpirationMs;

    private SecretKey key() {
        byte[] raw = secret.getBytes(StandardCharsets.UTF_8);
        if (raw.length < 32) {
            try {
                raw = MessageDigest.getInstance("SHA-256").digest(raw);
            } catch (NoSuchAlgorithmException e) {
                throw new IllegalStateException("SHA-256 is unavailable.", e);
            }
        }
        return Keys.hmacShaKeyFor(raw);
    }

    public String generateAccessToken(String username, String role) {
        return Jwts.builder()
            .subject(username)
            .claim("role", role)
            .claim("type", "access")
            .issuedAt(new Date())
            .expiration(new Date(System.currentTimeMillis() + expirationMs))
            .signWith(key())
            .compact();
    }

    public String generateRefreshToken(String username) {
        return Jwts.builder()
            .subject(username)
            .claim("type", "refresh")
            .issuedAt(new Date())
            .expiration(new Date(System.currentTimeMillis() + refreshExpirationMs))
            .signWith(key())
            .compact();
    }

    public String generateLocationVerificationToken(
            String username,
            Long userId,
            double latitude,
            double longitude,
            double accuracy,
            long gpsTimestamp,
            long ttlSeconds) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
            .subject(username)
            .claim("type", "location_verification")
            .claim("userId", userId)
            .claim("latitude", latitude)
            .claim("longitude", longitude)
            .claim("accuracy", accuracy)
            .claim("gpsTimestamp", gpsTimestamp)
            .id(UUID.randomUUID().toString())
            .issuedAt(new Date(now))
            .expiration(new Date(now + ttlSeconds * 1000))
            .signWith(key())
            .compact();
    }

    public Claims readClaims(String token) {
        return parseClaims(token).getPayload();
    }

    public String extractUsername(String token) {
        return parseClaims(token).getPayload().getSubject();
    }

    public boolean isValid(String token) {
        try {
            return "access".equals(parseClaims(token).getPayload().get("type", String.class));
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public long getExpirationMs() { return expirationMs; }

    private Jws<Claims> parseClaims(String token) {
        return Jwts.parser().verifyWith(key()).build().parseSignedClaims(token);
    }
}
