package et.gov.police.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.SQLException;

@Component
public class CaseStatusConstraintMigration implements ApplicationRunner {
    private static final String MIGRATE_CONSTRAINT = """
            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1
                    FROM pg_constraint
                    WHERE conname = 'cases_status_check'
                      AND conrelid = to_regclass('cases')
                      AND pg_get_constraintdef(oid) NOT LIKE '%PENDING_CLOSURE_REVIEW%'
                ) THEN
                    ALTER TABLE cases DROP CONSTRAINT cases_status_check;
                END IF;

                IF NOT EXISTS (
                    SELECT 1
                    FROM pg_constraint
                    WHERE conname = 'cases_status_check'
                      AND conrelid = to_regclass('cases')
                ) THEN
                    ALTER TABLE cases
                    ADD CONSTRAINT cases_status_check
                    CHECK (status IN (
                        'OPEN',
                        'UNDER_INVESTIGATION',
                        'PENDING_EVIDENCE',
                        'PENDING_COURT',
                        'PENDING_CLOSURE_REVIEW',
                        'CLOSED_SOLVED',
                        'CLOSED_UNSOLVED',
                        'SUSPENDED'
                    ));
                END IF;
            END;
            $$;
            """;

    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;

    public CaseStatusConstraintMigration(DataSource dataSource, JdbcTemplate jdbcTemplate) {
        this.dataSource = dataSource;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) throws SQLException {
        try (var connection = dataSource.getConnection()) {
            if (!connection.getMetaData().getDatabaseProductName().toLowerCase().contains("postgresql")) {
                return;
            }
        }
        jdbcTemplate.execute(MIGRATE_CONSTRAINT);
    }
}
