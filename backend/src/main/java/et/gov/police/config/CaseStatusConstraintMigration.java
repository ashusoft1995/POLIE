package et.gov.police.config;

import et.gov.police.model.Case;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.stream.Collectors;

@Component
public class CaseStatusConstraintMigration implements ApplicationRunner {
    private static final String CONSTRAINT_NAME = "cases_status_check";
    private static final String FIND_CONSTRAINT_SQL = """
            SELECT pg_get_constraintdef(oid)
            FROM pg_constraint
            WHERE conname = ? AND conrelid = 'cases'::regclass
            """;

    private final JdbcTemplate jdbcTemplate;

    public CaseStatusConstraintMigration(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        String definition = jdbcTemplate.query(
                FIND_CONSTRAINT_SQL,
                resultSet -> resultSet.next() ? resultSet.getString(1) : null,
                CONSTRAINT_NAME);
        if (containsEveryCaseStatus(definition)) {
            return;
        }

        String allowedStatuses = Arrays.stream(Case.CaseStatus.values())
                .map(status -> "'" + status.name() + "'")
                .collect(Collectors.joining(", "));
        jdbcTemplate.execute("""
                ALTER TABLE cases
                  DROP CONSTRAINT IF EXISTS cases_status_check,
                  ADD CONSTRAINT cases_status_check CHECK (status IN (%s))
                """.formatted(allowedStatuses));
    }

    static boolean containsEveryCaseStatus(String definition) {
        return definition != null && Arrays.stream(Case.CaseStatus.values())
                .allMatch(status -> definition.contains("'" + status.name() + "'"));
    }
}
