package et.gov.police.service;

import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.UserRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class CitizenNumberService implements ApplicationRunner {
    private final JdbcTemplate jdbcTemplate;
    private final UserRepository userRepository;

    public CitizenNumberService(JdbcTemplate jdbcTemplate, UserRepository userRepository) {
        this.jdbcTemplate = jdbcTemplate;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        jdbcTemplate.execute("CREATE SEQUENCE IF NOT EXISTS citizen_account_number_seq START WITH 1");

        Long highestAssignedNumber = jdbcTemplate.queryForObject(
                "SELECT COALESCE(MAX(CAST(citizen_number AS BIGINT)), 0) "
                        + "FROM users WHERE role = 'CITIZEN' AND citizen_number IS NOT NULL",
                Long.class);
        long highest = highestAssignedNumber == null ? 0 : highestAssignedNumber;
        jdbcTemplate.queryForObject(
                "SELECT setval('citizen_account_number_seq', ?, ?)",
                Long.class,
                Math.max(highest, 1),
                highest > 0);

        for (User citizen : userRepository.findByRoleAndCitizenNumberIsNullOrderByIdAsc(Role.CITIZEN)) {
            citizen.setCitizenNumber(nextCitizenNumber());
            userRepository.save(citizen);
        }
    }

    public String nextCitizenNumber() {
        Long number = jdbcTemplate.queryForObject(
                "SELECT nextval('citizen_account_number_seq')", Long.class);
        if (number == null) {
            throw new IllegalStateException("Could not allocate a citizen account number.");
        }
        return String.format(Locale.ROOT, "%04d", number);
    }
}
