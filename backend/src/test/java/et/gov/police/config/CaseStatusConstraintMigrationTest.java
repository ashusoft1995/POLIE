package et.gov.police.config;

import et.gov.police.model.Case;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CaseStatusConstraintMigrationTest {
    @Test
    void detectsOutdatedClosureStatusConstraint() {
        assertFalse(CaseStatusConstraintMigration.containsEveryCaseStatus(
                "CHECK (status IN ('OPEN', 'UNDER_INVESTIGATION'))"));
    }

    @Test
    void recognizesConstraintWithAllCurrentCaseStatuses() {
        String definition = "CHECK (status IN (" + java.util.Arrays.stream(Case.CaseStatus.values())
                .map(status -> "'" + status.name() + "'")
                .collect(java.util.stream.Collectors.joining(", ")) + "))";

        assertTrue(CaseStatusConstraintMigration.containsEveryCaseStatus(definition));
    }

    @Test
    void repairsOutdatedDatabaseConstraintOnStartup() {
        JdbcTemplate jdbcTemplate = mock(JdbcTemplate.class);
        when(jdbcTemplate.query(
                contains("pg_get_constraintdef"),
                org.mockito.ArgumentMatchers.<org.springframework.jdbc.core.ResultSetExtractor<String>>any(),
                org.mockito.ArgumentMatchers.eq("cases_status_check")))
                .thenReturn("CHECK (status IN ('OPEN', 'UNDER_INVESTIGATION'))");
        CaseStatusConstraintMigration migration = new CaseStatusConstraintMigration(jdbcTemplate);

        migration.run(null);

        verify(jdbcTemplate).execute(contains("'PENDING_CLOSURE_REVIEW'"));
    }
}
