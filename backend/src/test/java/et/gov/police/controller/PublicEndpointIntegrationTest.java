package et.gov.police.controller;

import et.gov.police.config.SecurityConfig;
import et.gov.police.security.AuthRateLimitFilter;
import et.gov.police.security.AuthRateLimitService;
import et.gov.police.security.JwtAuthFilter;
import et.gov.police.security.JwtUtil;
import et.gov.police.service.CitizenReportSubmitterResolver;
import et.gov.police.service.CrimeReportService;
import et.gov.police.service.LocationVerificationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.web.servlet.MockMvc;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {HealthController.class, CrimeReportController.class})
@Import({SecurityConfig.class, JwtAuthFilter.class, AuthRateLimitFilter.class})
@AutoConfigureMockMvc
class PublicEndpointIntegrationTest {

    private static final List<String> REQUIRED_TABLES = List.of(
            "audit_logs", "cases", "citizen_signup_challenges", "court_referrals",
            "criminal_records", "crime_reports", "employees", "evidences",
            "leave_requests", "missing_persons", "nominations", "payrolls",
            "role_permissions", "traffic_reports", "user_preferences", "users");

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private DataSource dataSource;

    @MockBean
    private CrimeReportService crimeReportService;

    @MockBean
    private CitizenReportSubmitterResolver submitterResolver;

    @MockBean
    private JwtUtil jwtUtil;

    @MockBean
    private UserDetailsService userDetailsService;

    @MockBean
    private LocationVerificationService locationVerificationService;

    @MockBean
    private AuthRateLimitService authRateLimitService;

    @BeforeEach
    void allowRequestsUnlessRateLimitIsUnderTest() {
        when(authRateLimitService.tryAcquire(anyString(), anyInt(), any()))
                .thenReturn(new AuthRateLimitService.Decision(true, 0));
    }

    @Test
    void healthReturnsUpWhenDatabaseAndRequiredTablesAreAvailable() throws Exception {
        Connection connection = org.mockito.Mockito.mock(Connection.class);
        DatabaseMetaData metadata = org.mockito.Mockito.mock(DatabaseMetaData.class);
        ResultSet tables = org.mockito.Mockito.mock(ResultSet.class);
        AtomicInteger index = new AtomicInteger();

        when(dataSource.getConnection()).thenReturn(connection);
        when(connection.getMetaData()).thenReturn(metadata);
        when(metadata.getTables(any(), any(), any(), any())).thenReturn(tables);
        when(tables.next()).thenAnswer(invocation -> index.get() < REQUIRED_TABLES.size());
        when(tables.getString("TABLE_NAME"))
                .thenAnswer(invocation -> REQUIRED_TABLES.get(index.getAndIncrement()));

        mockMvc.perform(get("/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.database.connected").value(true))
                .andExpect(jsonPath("$.database.requiredTables").value(16))
                .andExpect(jsonPath("$.database.missingTables").isEmpty());
    }

    @Test
    void boundaryStatusReturnsConfiguredStateWithoutAuthentication() throws Exception {
        when(crimeReportService.isLocationBoundaryConfigured()).thenReturn(true);

        mockMvc.perform(get("/api/crime-reports/location-boundary-status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.configured").value(true));
    }

    @Test
    void caseListRejectsRequestsWithoutAuthentication() throws Exception {
        mockMvc.perform(get("/api/cases"))
                .andExpect(status().isForbidden());
    }

    @Test
    void loginReturns429AndRetryAfterWhenRateLimitIsReached() throws Exception {
        when(authRateLimitService.tryAcquire(anyString(), anyInt(), any()))
                .thenReturn(
                        new AuthRateLimitService.Decision(true, 0),
                        new AuthRateLimitService.Decision(true, 0),
                        new AuthRateLimitService.Decision(true, 0),
                        new AuthRateLimitService.Decision(true, 0),
                        new AuthRateLimitService.Decision(true, 0),
                        new AuthRateLimitService.Decision(true, 0),
                        new AuthRateLimitService.Decision(true, 0),
                        new AuthRateLimitService.Decision(true, 0),
                        new AuthRateLimitService.Decision(true, 0),
                        new AuthRateLimitService.Decision(true, 0),
                        new AuthRateLimitService.Decision(false, 900));

        for (int attempt = 0; attempt < 10; attempt++) {
            mockMvc.perform(post("/api/auth/login"))
                    .andExpect(status().isNotFound());
        }

        mockMvc.perform(post("/api/auth/login"))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().string("Retry-After", "900"))
                .andExpect(jsonPath("$.success").value(false));

        verify(authRateLimitService, times(11)).tryAcquire(anyString(), anyInt(), any());
    }

    @Test
    void rateLimitServiceBlocksAtTheConfiguredThresholdAndSeparatesKeys() {
        AuthRateLimitService service = new AuthRateLimitService();

        assertThat(service.tryAcquire("client-a", 2, Duration.ofMinutes(15)).allowed()).isTrue();
        assertThat(service.tryAcquire("client-a", 2, Duration.ofMinutes(15)).allowed()).isTrue();
        AuthRateLimitService.Decision blocked =
                service.tryAcquire("client-a", 2, Duration.ofMinutes(15));

        assertThat(blocked.allowed()).isFalse();
        assertThat(blocked.retryAfterSeconds()).isBetween(1L, 900L);
        assertThat(service.tryAcquire("client-b", 2, Duration.ofMinutes(15)).allowed()).isTrue();
    }
}
