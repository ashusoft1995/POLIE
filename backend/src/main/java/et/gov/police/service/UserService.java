package et.gov.police.service;

import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
@Transactional
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public Page<User> getAllUsers(int page, int limit, Optional<String> role) {
        Pageable pageable = PageRequest.of(page, limit, Sort.by("createdAt").descending());
        if (role.isPresent()) {
            try {
                return userRepository.findAllByRole(
                        Role.valueOf(role.get().trim().toUpperCase(Locale.ROOT)), pageable);
            } catch (IllegalArgumentException e) {
                throw new ValidationException("Invalid user role.");
            }
        }
        return userRepository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }

    @Transactional(readOnly = true)
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }

    public User createUser(String email, String password, Role role) {
        if (email == null || email.isBlank() || !email.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
            throw new ValidationException("A valid email is required.");
        }
        validatePassword(password);
        if (userRepository.existsByEmail(email.trim().toLowerCase(Locale.ROOT))) {
            throw new ValidationException("Email is already registered.");
        }
        if (role == null) {
            throw new ValidationException("User role is required.");
        }

        String baseUsername = email.substring(0, email.indexOf('@')).trim();
        String username = baseUsername;
        int suffix = 1;
        while (userRepository.existsByUsername(username)) {
            username = baseUsername + suffix++;
        }
        User user = new User();
        user.setUsername(username);
        user.setEmail(email.trim().toLowerCase(Locale.ROOT));
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        return userRepository.save(user);
    }

    public User updateUserRole(Long id, Role newRole) {
        if (newRole == null) {
            throw new ValidationException("User role is required.");
        }
        User user = getUserById(id);
        user.setRole(newRole);
        return userRepository.save(user);
    }

    public void resetPassword(Long id, String newPassword) {
        validatePassword(newPassword);
        User user = getUserById(id);
        user.setPassword(passwordEncoder.encode(newPassword));
        user.clearResetOtp();
        user.setFailedLoginAttempts(0);
        user.setAccountLocked(false);
        userRepository.save(user);
    }

    public User suspendUser(Long id) {
        User user = getUserById(id);
        user.setEnabled(false);
        return userRepository.save(user);
    }

    public User activateUser(Long id) {
        User user = getUserById(id);
        user.setEnabled(true);
        user.setAccountLocked(false);
        user.setFailedLoginAttempts(0);
        return userRepository.save(user);
    }

    public void deleteUser(Long id) {
        suspendUser(id);
    }

    @Transactional(readOnly = true)
    public List<User> getUsersByRole(Role role) {
        return userRepository.findByRole(role);
    }

    private void validatePassword(String password) {
        if (password == null || password.length() < 8) {
            throw new ValidationException("Password must be at least 8 characters.");
        }
    }
}
