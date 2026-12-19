package et.gov.police.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ByteArrayResource;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class HossanaBoundaryValidatorTest {
    private static final String TEST_POLYGON = """
            {"type":"FeatureCollection","features":[{"type":"Feature","geometry":{"type":"Polygon","coordinates":[
              [[0,0],[10,0],[10,10],[0,10],[0,0]],
              [[4,4],[6,4],[6,6],[4,6],[4,4]]
            ]}}]}
            """;

    @Test
    void checksPolygonInteriorBoundaryAndHoleWithoutUsingBoundingBox() {
        HossanaBoundaryValidator validator = validator(TEST_POLYGON);

        assertTrue(validator.isConfigured());
        assertTrue(validator.contains(2, 2));
        assertTrue(validator.contains(0, 5));
        assertFalse(validator.contains(12, 5));
        assertFalse(validator.contains(5, 5));
    }

    @Test
    void unconfiguredPlaceholderDoesNotActivateEnforcement() {
        HossanaBoundaryValidator validator = validator(
                "{\"type\":\"FeatureCollection\",\"status\":\"unconfigured\",\"features\":[]}");

        assertFalse(validator.isConfigured());
        assertFalse(validator.contains(2, 2));
    }

    private static HossanaBoundaryValidator validator(String geoJson) {
        return new HossanaBoundaryValidator(
                new ObjectMapper(),
                new ByteArrayResource(geoJson.getBytes(StandardCharsets.UTF_8)));
    }
}
