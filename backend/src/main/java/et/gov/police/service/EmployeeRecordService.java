package et.gov.police.service;

import et.gov.police.dto.EmployeeRecordResponse;
import et.gov.police.dto.EmployeeRequest;
import et.gov.police.dto.EmployeeReviewRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Employee;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.EmployeeRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class EmployeeRecordService {
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int ACTIVATION_TOKEN_BYTES = 32;

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;

    public EmployeeRecordService(
            EmployeeRepository employeeRepository,
            UserRepository userRepository,
            EmailService emailService,
            PasswordEncoder passwordEncoder) {
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<EmployeeRecordResponse> getAllRecords() {
        return employeeRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .filter(record -> record.getUser() == null || !record.getUser().isArchived())
                .map(EmployeeRecordResponse::from)
                .toList();
    }

    public EmployeeRecordResponse createRecord(EmployeeRequest request, User registeredBy) {
        String badgeNumber = request.getBadgeNumber().trim();
        String nationalId = request.getNationalId().trim();
        String email = request.getEmail() == null ? null : request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (employeeRepository.existsByBadgeNumber(badgeNumber) || userRepository.existsByUsername(badgeNumber)) {
            throw new ValidationException("Badge number is already registered.");
        }
        if (employeeRepository.existsByNationalId(nationalId)) {
            throw new ValidationException("National ID is already registered.");
        }
        if (email != null && !email.isBlank()
                && (userRepository.existsByEmail(email) || employeeRepository.existsByEmailIgnoreCase(email))) {
            throw new ValidationException("Email address is already registered.");
        }

        Employee employee = new Employee();
        employee.setFullName(request.getFullName().trim());
        employee.setNationalId(request.getNationalId().trim());
        employee.setDateOfBirth(request.getDateOfBirth());
        employee.setGender(parseGender(request.getGender()));
        employee.setPhone(request.getPhone().trim());
        employee.setEmail(blankToNull(request.getEmail()));
        employee.setAddress(request.getAddress().trim());
        employee.setCity(blankToNull(request.getCity()));
        employee.setBadgeNumber(request.getBadgeNumber().trim());
        employee.setRank(request.getRank().trim());
        employee.setDepartment(request.getDepartment().trim());
        employee.setDivision(blankToNull(request.getDivision()));
        employee.setJoiningDate(request.getJoiningDate());
        employee.setContractType(blankToNull(request.getContractType()));
        employee.setBasicSalary(request.getBasicSalary());
        employee.setBankName(blankToNull(request.getBankName()));
        employee.setBankAccount(blankToNull(request.getBankAccount()));
        employee.setEmergencyContactName(blankToNull(request.getEmergencyContactName()));
        employee.setEmergencyContactPhone(blankToNull(request.getEmergencyContactPhone()));
        employee.setEmergencyContactRelation(blankToNull(request.getEmergencyContactRelation()));
        employee.setNotes(blankToNull(request.getNotes()));
        employee.setEmploymentStatus(Employee.EmploymentStatus.PENDING_APPROVAL);
        employee.setRegisteredBy(registeredBy);

        Employee saved = employeeRepository.save(employee);
        notifyEmployee(saved, "Staff registration submitted",
                "Your staff registration for badge " + saved.getBadgeNumber() + " is pending Police Head approval.");
        return EmployeeRecordResponse.from(saved);
    }

    public EmployeeRecordResponse reviewRecord(Long id, EmployeeReviewRequest request, User reviewer) {
        if (request == null || request.approved() == null) {
            throw new ValidationException("A staff approval decision is required.");
        }
        if (!request.approved() && (request.remarks() == null || request.remarks().isBlank())) {
            throw new ValidationException("A reason is required when rejecting a staff record.");
        }
        if (reviewer.getRole() != Role.POLICE_HEAD || !reviewer.isEnabled()) {
            throw new ValidationException("Only an active Police Head can review staff records.");
        }

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff record not found."));
        if (employee.getEmploymentStatus() != Employee.EmploymentStatus.PENDING_APPROVAL) {
            throw new ValidationException("Only pending staff records can be reviewed.");
        }

        if (request.approved()) {
            activateRecord(employee, request.role());
        }
        employee.setEmploymentStatus(request.approved()
                ? Employee.EmploymentStatus.ACTIVE
                : Employee.EmploymentStatus.REJECTED);
        employee.setReviewedBy(reviewer);
        employee.setReviewedAt(LocalDateTime.now());
        employee.setReviewRemarks(request.remarks() == null || request.remarks().isBlank()
                ? null
                : request.remarks().trim());
        Employee saved = employeeRepository.save(employee);
        if (request.approved()) {
            User account = saved.getUser();
            String token = newActivationToken();
            account.setActivationTokenHash(AuthService.hashToken(token));
            account.setActivationTokenExpiry(LocalDateTime.now().plusHours(24));
            userRepository.save(account);
            String activationUrl = frontendUrl.replaceAll("/+$", "")
                    + "/activate-account?token=" + token;
            emailService.sendOfficerActivationEmail(account.getEmail(), account.getFullName(), activationUrl);
        } else {
            notifyEmployee(saved, "Staff registration rejected",
                    "Your staff registration was rejected."
                            + (request.remarks() == null ? "" : " Reason: " + request.remarks()));
        }
        return EmployeeRecordResponse.from(saved);
    }

    private void activateRecord(Employee employee, String requestedRole) {
        Role role;
        try {
            role = Role.valueOf(requestedRole == null ? "" : requestedRole.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ValidationException("Select System Admin, HR, Traffic, Detective, or Preventive for the staff role.");
        }
        if (role != Role.SYSTEM_ADMIN && role != Role.HR && role != Role.TRAFFIC
                && role != Role.DETECTIVE && role != Role.PREVENTIVE) {
            throw new ValidationException("Select System Admin, HR, Traffic, Detective, or Preventive for the staff role.");
        }
        if (employee.getEmail() == null || employee.getEmail().isBlank()) {
            throw new ValidationException("An email address is required to activate an officer account.");
        }

        String email = employee.getEmail().trim().toLowerCase(Locale.ROOT);
        String username = employee.getBadgeNumber().trim();
        if (userRepository.existsByEmail(email)) {
            throw new ValidationException("An account already exists for this email address.");
        }
        if (userRepository.existsByUsername(username)) {
            throw new ValidationException("An account already exists for this badge number.");
        }

        User account = new User();
        account.setUsername(username);
        account.setEmail(email);
        account.setFullName(employee.getFullName());
        account.setPhone(employee.getPhone());
        account.setRole(role);
        account.setBadge(employee.getBadgeNumber());
        account.setRank(employee.getRank());
        account.setPassword(passwordEncoder.encode(newActivationToken()));
        account.setEnabled(false);
        account.setAccountActivated(false);
        employee.setEmail(email);
        employee.setUser(userRepository.save(account));
    }

    private String newActivationToken() {
        byte[] bytes = new byte[ACTIVATION_TOKEN_BYTES];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private void notifyEmployee(Employee employee, String title, String details) {
        if (emailService != null && employee.getEmail() != null && !employee.getEmail().isBlank()) {
            emailService.sendNotificationEmail(
                    employee.getEmail(), employee.getFullName(), title, title, details);
        }
    }

    private Employee.Gender parseGender(String gender) {
        if (gender == null || gender.isBlank()) {
            return null;
        }
        try {
            return Employee.Gender.valueOf(gender.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ValidationException("Gender must be MALE, FEMALE, or OTHER.");
        }
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
