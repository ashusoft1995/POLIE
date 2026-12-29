package et.gov.police.service;

import et.gov.police.dto.EmployeeRegistrationRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@Transactional
public class EmployeeService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLoggingService auditLoggingService;

    public EmployeeService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuditLoggingService auditLoggingService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLoggingService = auditLoggingService;
    }

    public User registerEmployee(EmployeeRegistrationRequest request) {
        validateRegistration(request);
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ValidationException("Email is already registered.");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new ValidationException("Username is already taken.");
        }

        User user = new User();
        user.setUsername(request.getUsername().trim());
        user.setEmail(request.getEmail().trim().toLowerCase(Locale.ROOT));
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName().trim());
        user.setRole(parseRole(request.getRole()));
        user.setBadge(request.getBadge());
        user.setRank(request.getRank());
        user.setEnabled(true);
        User saved = userRepository.save(user);
        auditLoggingService.recordAccountChange(
                "ACCOUNT_CREATED", saved.getId(), null, auditLoggingService.accountSnapshot(saved));
        return saved;
    }

    @Transactional(readOnly = true)
    public List<User> getAllEmployees() {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() != Role.CITIZEN && !user.isArchived())
                .toList();
    }

    @Transactional(readOnly = true)
    public User getEmployeeById(Long id) {
        return userRepository.findById(id)
                .filter(user -> user.getRole() != Role.CITIZEN)
                .filter(user -> !user.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found."));
    }

    @Transactional(readOnly = true)
    public List<User> getEmployeesByRole(Role role) {
        if (role == Role.CITIZEN) {
            return List.of();
        }
        return userRepository.findByRole(role).stream()
                .filter(user -> user.isEnabled() && !user.isArchived())
                .toList();
    }

    public User updateEmployee(Long id, EmployeeRegistrationRequest request) {
        User user = getEmployeeById(id);
        Map<String, Object> before = auditLoggingService.accountSnapshot(user);
        if (user.getRole() == Role.SYSTEM_ADMIN && user.isEnabled()
                && request.getRole() != null && !request.getRole().isBlank()
                && parseRole(request.getRole()) != Role.SYSTEM_ADMIN
                && userRepository.countByRoleAndEnabledTrueAndArchivedFalse(Role.SYSTEM_ADMIN) <= 1) {
            throw new ValidationException("The last active system administrator cannot be demoted.");
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()
                && !request.getEmail().equalsIgnoreCase(user.getEmail())
                && userRepository.existsByEmail(request.getEmail().trim().toLowerCase(Locale.ROOT))) {
            throw new ValidationException("Email is already registered.");
        }
        if (request.getUsername() != null && !request.getUsername().isBlank()
                && !request.getUsername().equals(user.getUsername())
                && userRepository.existsByUsername(request.getUsername().trim())) {
            throw new ValidationException("Username is already taken.");
        }

        if (request.getUsername() != null && !request.getUsername().isBlank()) {
            user.setUsername(request.getUsername().trim());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            user.setEmail(request.getEmail().trim().toLowerCase(Locale.ROOT));
        }
        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName().trim());
        }
        if (request.getRole() != null && !request.getRole().isBlank()) {
            user.setRole(parseRole(request.getRole()));
        }
        if (request.getBadge() != null) {
            user.setBadge(request.getBadge());
        }
        if (request.getRank() != null) {
            user.setRank(request.getRank());
        }
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            validatePassword(request.getPassword());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        User saved = userRepository.save(user);
        Map<String, Object> after = auditLoggingService.accountSnapshot(saved);
        if (!before.equals(after)) {
            auditLoggingService.recordAccountChange("ACCOUNT_UPDATED", saved.getId(), before, after);
        }
        return saved;
    }

    public void toggleEmployeeStatus(Long id) {
        User user = getEmployeeById(id);
        if (!user.isAccountActivated()) {
            throw new ValidationException("An officer account cannot be enabled or disabled before activation.");
        }
        if (user.getRole() == Role.SYSTEM_ADMIN && user.isEnabled()
                && userRepository.countByRoleAndEnabledTrueAndArchivedFalse(Role.SYSTEM_ADMIN) <= 1) {
            throw new ValidationException("The last active system administrator cannot be disabled.");
        }
        Map<String, Object> before = auditLoggingService.accountSnapshot(user);
        user.setEnabled(!user.isEnabled());
        if (user.isEnabled()) {
            user.setAccountLocked(false);
            user.setFailedLoginAttempts(0);
        }
        User saved = userRepository.save(user);
        auditLoggingService.recordAccountChange(
                "ACCOUNT_STATUS", saved.getId(), before, auditLoggingService.accountSnapshot(saved));
    }

    public void deleteEmployee(Long id) {
        User user = getEmployeeById(id);
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ValidationException("An authenticated System Admin is required to archive accounts.");
        }
        if (user.getUsername().equalsIgnoreCase(authentication.getName())) {
            throw new ValidationException("You cannot archive your own account.");
        }
        if (user.getRole() == Role.SYSTEM_ADMIN && user.isEnabled()
                && userRepository.countByRoleAndEnabledTrueAndArchivedFalse(Role.SYSTEM_ADMIN) <= 1) {
            throw new ValidationException("The last active system administrator cannot be archived.");
        }
        Map<String, Object> before = auditLoggingService.accountSnapshot(user);
        user.setArchived(true);
        user.setEnabled(false);
        User saved = userRepository.save(user);
        auditLoggingService.recordAccountChange(
                "ACCOUNT_ARCHIVED", saved.getId(), before, auditLoggingService.accountSnapshot(saved));
    }

    @Transactional(readOnly = true)
    public Long countAll() {
        return java.util.Arrays.stream(Role.values())
                .filter(role -> role != Role.CITIZEN)
                .mapToLong(userRepository::countByRoleAndArchivedFalse)
                .sum();
    }

    private void validateRegistration(EmployeeRegistrationRequest request) {
        if (request == null) {
            throw new ValidationException("Employee details are required.");
        }
        if (request.getUsername() == null || request.getUsername().isBlank()) {
            throw new ValidationException("Username is required.");
        }
        if (request.getEmail() == null || request.getEmail().isBlank()
                || !request.getEmail().matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
            throw new ValidationException("A valid email is required.");
        }
        if (request.getFullName() == null || request.getFullName().isBlank()) {
            throw new ValidationException("Full name is required.");
        }
        validatePassword(request.getPassword());
        parseRole(request.getRole());
    }

    private void validatePassword(String password) {
        if (password == null || password.length() < 8) {
            throw new ValidationException("Password must be at least 8 characters.");
        }
    }

    private Role parseRole(String role) {
        try {
            Role parsed = Role.valueOf(role.trim().toUpperCase(Locale.ROOT));
            if (parsed == Role.CITIZEN) {
                throw new ValidationException("Citizen accounts must be created through citizen sign-up.");
            }
            return parsed;
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new ValidationException("Invalid employee role.");
        }
    }
}
