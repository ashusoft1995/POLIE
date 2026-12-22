package et.gov.police.repository;

import et.gov.police.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.stereotype.Repository;
import jakarta.persistence.LockModeType;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<User> findByActivationTokenHash(String activationTokenHash);

    Optional<User> findByUsername(String username);

    Optional<User> findByCitizenNumber(String citizenNumber);

    java.util.List<User> findByRoleAndCitizenNumberIsNullOrderByIdAsc(et.gov.police.model.Role role);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

    // Find by either username OR email (login with either)
    @Query("SELECT u FROM User u WHERE u.email = :identifier OR u.username = :identifier")
    Optional<User> findByUsernameOrEmail(String identifier);

    // Find users by role
    @Query("SELECT u FROM User u WHERE u.role = :role")
    java.util.List<User> findByRole(et.gov.police.model.Role role);

    Page<User> findAllByRole(et.gov.police.model.Role role, Pageable pageable);

    long countByRole(et.gov.police.model.Role role);

    long countByRoleAndEnabledTrueAndArchivedFalse(et.gov.police.model.Role role);

    long countByRoleAndArchivedFalse(et.gov.police.model.Role role);
}
