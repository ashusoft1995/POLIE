package et.gov.police.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import et.gov.police.dto.LocationVerificationRequest;
import et.gov.police.exception.LocationVerificationException;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LocationVerificationServiceTest {
    private final JwtUtil jwtUtil = new JwtUtil();
    private final HossanaBoundaryValidator boundaryValidator = new HossanaBoundaryValidator(
            new ObjectMapper(),
            new ByteArrayResource("""
                    {"type":"Polygon","coordinates":[
                      [[35,7],[36,7],[36,8],[35,8],[35,7]]
                    ]}
                    """.getBytes(StandardCharsets.UTF_8)));
    private LocationVerificationService service;
    private User citizen;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(jwtUtil, "secret", "a-test-secret-long-enough-for-hmac-signing-123456");
        service = new LocationVerificationService(boundaryValidator, jwtUtil, 100, 120, 30);
        citizen = new User();
        citizen.setId(42L);
        citizen.setUsername("citizen");
        citizen.setRole(Role.CITIZEN);
    }

    @Test
    void issuesShortLivedTokenForAccurateInsideLocation() {
        var verified = service.verify(citizen, currentPosition(35.5, 7.5, 25));

        assertTrue(service.isTokenValid(verified.token(), citizen));
    }

    @Test
    void rejectsOutsideAndInaccurateDeviceLocations() {
        LocationVerificationException outside = assertThrows(LocationVerificationException.class,
                () -> service.verify(citizen, currentPosition(37, 7.5, 25)));
        assertTrue(outside.getMessage().contains("physically within Hossana City"));
        assertThrows(LocationVerificationException.class,
                () -> service.verify(citizen, currentPosition(35.5, 7.5, 500)));
    }

    @Test
    void rejectsExpiredTamperedAndForeignUserTokens() {
        long now = System.currentTimeMillis();
        String expired = jwtUtil.generateLocationVerificationToken(
                citizen.getUsername(), citizen.getId(), 7.5, 35.5, 25, now, -1);
        assertFalse(service.isTokenValid(expired, citizen));

        var current = service.verify(citizen, currentPosition(35.5, 7.5, 25));
        assertFalse(service.isTokenValid(current.token() + "tampered", citizen));
        User otherCitizen = new User();
        otherCitizen.setId(43L);
        otherCitizen.setUsername("other");
        otherCitizen.setRole(Role.CITIZEN);
        assertFalse(service.isTokenValid(current.token(), otherCitizen));
    }

    private static LocationVerificationRequest currentPosition(double longitude, double latitude, double accuracy) {
        return new LocationVerificationRequest(latitude, longitude, accuracy, System.currentTimeMillis());
    }
}
