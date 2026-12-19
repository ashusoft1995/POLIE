package et.gov.police.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@Component
public class HossanaBoundaryValidator {
    private final List<Polygon> polygons;

    public HossanaBoundaryValidator(
            ObjectMapper objectMapper,
            @Value("${app.location.boundary-file:classpath:geojson/hossana-city-boundary.geojson}")
            Resource boundaryResource) {
        this.polygons = loadPolygons(objectMapper, boundaryResource);
    }

    public boolean isConfigured() {
        return !polygons.isEmpty();
    }

    public boolean contains(double longitude, double latitude) {
        if (!isConfigured() || !Double.isFinite(longitude) || !Double.isFinite(latitude)
                || longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) {
            return false;
        }
        return polygons.stream().anyMatch(polygon -> polygon.contains(longitude, latitude));
    }

    private static List<Polygon> loadPolygons(ObjectMapper mapper, Resource resource) {
        try (InputStream input = resource.getInputStream()) {
            JsonNode root = mapper.readTree(input);
            if ("unconfigured".equalsIgnoreCase(root.path("status").asText())) {
                return List.of();
            }
            List<Polygon> result = new ArrayList<>();
            JsonNode features = "FeatureCollection".equals(root.path("type").asText())
                    ? root.path("features") : mapper.createArrayNode().add(root);
            for (JsonNode feature : features) {
                JsonNode geometry = "Feature".equals(feature.path("type").asText())
                        ? feature.path("geometry") : feature;
                String type = geometry.path("type").asText();
                JsonNode coordinates = geometry.path("coordinates");
                if ("Polygon".equals(type)) {
                    Polygon polygon = parsePolygon(coordinates);
                    if (polygon != null) result.add(polygon);
                } else if ("MultiPolygon".equals(type)) {
                    for (JsonNode polygonCoordinates : coordinates) {
                        Polygon polygon = parsePolygon(polygonCoordinates);
                        if (polygon != null) result.add(polygon);
                    }
                }
            }
            return List.copyOf(result);
        } catch (IOException | RuntimeException e) {
            throw new IllegalStateException("Unable to load the configured Hossana City GeoJSON boundary.", e);
        }
    }

    private static Polygon parsePolygon(JsonNode coordinates) {
        if (!coordinates.isArray() || coordinates.isEmpty()) return null;
        List<List<Point>> rings = new ArrayList<>();
        for (JsonNode ringNode : coordinates) {
            List<Point> ring = new ArrayList<>();
            for (JsonNode coordinate : ringNode) {
                if (!coordinate.isArray() || coordinate.size() < 2
                        || !coordinate.get(0).isNumber() || !coordinate.get(1).isNumber()) {
                    return null;
                }
                ring.add(new Point(coordinate.get(0).asDouble(), coordinate.get(1).asDouble()));
            }
            if (ring.size() < 4) return null;
            rings.add(List.copyOf(ring));
        }
        return new Polygon(List.copyOf(rings));
    }

    private record Point(double longitude, double latitude) {}

    private record Polygon(List<List<Point>> rings) {
        boolean contains(double longitude, double latitude) {
            if (!insideRing(rings.get(0), longitude, latitude)) return false;
            for (int i = 1; i < rings.size(); i++) {
                if (insideRing(rings.get(i), longitude, latitude)) return false;
            }
            return true;
        }

        private static boolean insideRing(List<Point> ring, double longitude, double latitude) {
            boolean inside = false;
            for (int i = 0, j = ring.size() - 1; i < ring.size(); j = i++) {
                Point a = ring.get(i);
                Point b = ring.get(j);
                if (onSegment(a, b, longitude, latitude)) return true;
                boolean crosses = (a.latitude > latitude) != (b.latitude > latitude)
                        && longitude < (b.longitude - a.longitude) * (latitude - a.latitude)
                                / (b.latitude - a.latitude) + a.longitude;
                if (crosses) inside = !inside;
            }
            return inside;
        }

        private static boolean onSegment(Point a, Point b, double x, double y) {
            double cross = (x - a.longitude) * (b.latitude - a.latitude)
                    - (y - a.latitude) * (b.longitude - a.longitude);
            if (Math.abs(cross) > 1e-10) return false;
            return x >= Math.min(a.longitude, b.longitude) - 1e-10
                    && x <= Math.max(a.longitude, b.longitude) + 1e-10
                    && y >= Math.min(a.latitude, b.latitude) - 1e-10
                    && y <= Math.max(a.latitude, b.latitude) + 1e-10;
        }
    }
}
