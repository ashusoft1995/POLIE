package et.gov.police.service;

import et.gov.police.model.User;
import et.gov.police.model.Role;
import et.gov.police.repository.UserRepository;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Service for User management (Admin)
 */
@Slf4j
@Service
@Transactional
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /**
     * Get all users with pagination
     */
    public Page<User> getAllUsers(int page, int limit, Optional<String> role) {
        log.info("Fetching users - page: {}, limit: {}", page, limit);
        
        Sort sort = Sort.by("createdAt").descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        
        return userRepository.findAll(pageable);
    }

    /**
     * Get single user
     */
    public User getUserById(Long id) {
        log.info("Fetching user - id: {}", id);
        return userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));
    }

    /**
     * Get user by email
     */
    public User getUserByEmail(String email) {
        log.info("Fetching user - email: {}", email);
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    /**
     * Create new user
     */
    public User createUser(String email, String password, Role role) {
        log.info("Creating new user - email: {}", email);
        
        validateUserCreation(email, password);
        
        // Check if email already exists
        if (userRepository.findByEmail(email).isPresent()) {
            throw new ValidationException("User with email " + email + " already exists");
        }
        
        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        user.setActive(true);
        user.setCreatedAt(LocalDateTime.now());
        
        User saved = userRepository.save(user);
        log.info("User created successfully - id: {}", saved.getId());
        return saved;
    }

    /**
     * Update user role
     */
    public User updateUserRole(Long id, Role newRole) {
        log.info("Updating user role - id: {}, newRole: {}", id, newRole);
        
        User user = getUserById(id);
        user.setRole(newRole);
        user.setUpdatedAt(LocalDateTime.now());
        
        User updated = userRepository.save(user);
        log.info("User role updated successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Reset user password
     */
    public void resetPassword(Long id, String newPassword) {
        log.info("Resetting password for user - id: {}", id);
        
        validatePassword(newPassword);
        
        User user = getUserById(id);
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setUpdatedAt(LocalDateTime.now());
        
        userRepository.save(user);
        log.info("Password reset successfully - id: {}", id);
    }

    /**
     * Suspend user account
     */
    public User suspendUser(Long id) {
        log.info("Suspending user - id: {}", id);
        
        User user = getUserById(id);
        user.setActive(false);
        user.setUpdatedAt(LocalDateTime.now());
        
        User updated = userRepository.save(user);
        log.info("User suspended successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Activate user account
     */
    public User activateUser(Long id) {
        log.info("Activating user - id: {}", id);
        
        User user = getUserById(id);
        user.setActive(true);
        user.setUpdatedAt(LocalDateTime.now());
        
        User updated = userRepository.save(user);
        log.info("User activated successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Delete user
     */
    public void deleteUser(Long id) {
        log.info("Deleting user - id: {}", id);
        
        User user = getUserById(id);
        userRepository.delete(user);
        
        log.info("User deleted successfully - id: {}", id);
    }

    /**
     * Get users by role
     */
    public List<User> getUsersByRole(Role role) {
        log.info("Fetching users by role - role: {}", role);
        return userRepository.findByRole(role);
    }

    /**
     * Validate user creation
     */
    private void validateUserCreation(String email, String password) {
        if (email == null || email.isEmpty()) {
            throw new ValidationException("Email is required");
        }
        
        if (!email.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
            throw new ValidationException("Invalid email format");
        }
        
        validatePassword(password);
    }

    /**
     * Validate password
     */
    private void validatePassword(String password) {
        if (password == null || password.length() < 8) {
            throw new ValidationException("Password must be at least 8 characters");
        }
        
        if (!password.matches(".*[A-Z].*")) {
            throw new ValidationException("Password must contain uppercase letter");
        }
        
        if (!password.matches(".*[a-z].*")) {
            throw new ValidationException("Password must contain lowercase letter");
        }
        
        if (!password.matches(".*[0-9].*")) {
            throw new ValidationException("Password must contain number");
        }
    }
}
