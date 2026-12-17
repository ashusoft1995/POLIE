package et.gov.police.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@RestController
public class HealthController {

    private static final Set<String> REQUIRED_TABLES = Set.of(
            "audit_logs",
            "cases",
            "citizen_signup_challenges",
            "court_referrals",
            "criminal_records",
            "crime_reports",
            "employees",
            "evidences",
            "leave_requests",
            "missing_persons",
            "nominations",
            "payrolls",
            "role_permissions",
            "traffic_reports",
            "user_preferences",
            "users");

    private final DataSource dataSource;
    private final String mailHost;
    private final String mailUsername;
    private final String mailPassword;

    public HealthController(
            DataSource dataSource,
            @Value("${spring.mail.host:}") String mailHost,
            @Value("${spring.mail.username:}") String mailUsername,
            @Value("${spring.mail.password:}") String mailPassword) {
        this.dataSource = dataSource;
        this.mailHost = mailHost;
        this.mailUsername = mailUsername;
        this.mailPassword = mailPassword;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        List<String> missingTables = new ArrayList<>(REQUIRED_TABLES);
        boolean databaseConnected = false;
        try (Connection connection = dataSource.getConnection();
                ResultSet tables = connection.getMetaData().getTables(
                        connection.getCatalog(), connection.getSchema(), "%", new String[]{"TABLE"})) {
            databaseConnected = true;
            while (tables.next()) {
                missingTables.remove(tables.getString("TABLE_NAME").toLowerCase(Locale.ROOT));
            }
        } catch (SQLException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(healthPayload(false, false, missingTables));
        }

        boolean tablesReady = missingTables.isEmpty();
        return ResponseEntity.status(databaseConnected && tablesReady
                        ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE)
                .body(healthPayload(databaseConnected, tablesReady, missingTables));
    }

    private Map<String, Object> healthPayload(
            boolean databaseConnected, boolean tablesReady, List<String> missingTables) {
        boolean mailConfigured = !mailHost.isBlank()
                && !mailUsername.isBlank()
                && !mailPassword.isBlank()
                && !mailUsername.contains("example.com")
                && !mailPassword.contains("app-password")
                && !mailPassword.contains("your-");
        return Map.of(
                "status", databaseConnected && tablesReady ? "UP" : "DOWN",
                "service", "hossana-police-backend",
                "database", Map.of(
                        "connected", databaseConnected,
                        "requiredTables", REQUIRED_TABLES.size(),
                        "missingTables", missingTables),
                "email", Map.of(
                        "credentialsConfigured", mailConfigured,
                        "smtpHostConfigured", !mailHost.isBlank()));
    }
}
