package et.gov.police.repository;

import et.gov.police.model.CitizenSignupChallenge;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface CitizenSignupChallengeRepository extends JpaRepository<CitizenSignupChallenge, Long> {
    Optional<CitizenSignupChallenge> findByEmail(String email);
    Optional<CitizenSignupChallenge> findByUsername(String username);
    void deleteByExpiresAtBefore(LocalDateTime time);
}
