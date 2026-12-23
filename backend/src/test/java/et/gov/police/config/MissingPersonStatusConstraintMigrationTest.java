package et.gov.police.config;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MissingPersonStatusConstraintMigrationTest {
    @Test
    void repairsOutdatedMissingPersonStatusConstraintOnStartup() {
        JdbcTemplate jdbcTemplate = mock(JdbcTemplate.class);
        when(jdbcTemplate.query(
                contains("pg_get_constraintdef"),
                org.mockito.ArgumentMatchers.<org.springframework.jdbc.core.ResultSetExtractor<String>>any(),
                org.mockito.ArgumentMatchers.eq("missing_persons_status_check")))
                .thenReturn("CHECK (status IN ('ACTIVE', 'REJECTED'))");
        MissingPersonStatusConstraintMigration migration =
                new MissingPersonStatusConstraintMigration(jdbcTemplate);

        migration.run(null);

        verify(jdbcTemplate).execute(contains("'REVIEWED'"));
    }

    @Test
    void reportsOutdatedConstraintWithoutPreventiveReviewStatus() {
        assertFalse(MissingPersonStatusConstraintMigration.containsEveryReportStatus(
                "CHECK (status IN ('ACTIVE', 'REJECTED'))"));
    }
}
