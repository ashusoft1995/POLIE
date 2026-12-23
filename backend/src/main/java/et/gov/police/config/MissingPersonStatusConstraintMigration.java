package et.gov.police.config;

import et.gov.police.model.MissingPerson;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.stream.Collectors;

@Component
public class MissingPersonStatusConstraintMigration implements ApplicationRunner {
    private static final String CONSTRAINT_NAME = "missing_persons_status_check";
    private static final String FIND_CONSTRAINT_SQL = """
            SELECT pg_get_constraintdef(oid)
            FROM pg_constraint
            WHERE conname = ? AND conrelid = 'missing_persons'::regclass
            """;

    private final JdbcTemplate jdbcTemplate;

    public MissingPersonStatusConstraintMigration(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        String definition = jdbcTemplate.query(
                FIND_CONSTRAINT_SQL,
                resultSet -> resultSet.next() ? resultSet.getString(1) : null,
                CONSTRAINT_NAME);
        if (containsEveryReportStatus(definition)) {
            return;
        }

        String allowedStatuses = Arrays.stream(MissingPerson.ReportStatus.values())
                .map(status -> "'" + status.name() + "'")
                .collect(Collectors.joining(", "));
        jdbcTemplate.execute("""
                ALTER TABLE missing_persons
                  DROP CONSTRAINT IF EXISTS missing_persons_status_check,
                  ADD CONSTRAINT missing_persons_status_check CHECK (status IN (%s))
                """.formatted(allowedStatuses));
    }

    static boolean containsEveryReportStatus(String definition) {
        return definition != null && Arrays.stream(MissingPerson.ReportStatus.values())
                .allMatch(status -> definition.contains("'" + status.name() + "'"));
    }
}
