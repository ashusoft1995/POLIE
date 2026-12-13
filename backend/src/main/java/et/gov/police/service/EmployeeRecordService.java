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
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Autowired;

@Service
@Transactional
public class EmployeeRecordService {
    private final EmployeeRepository employeeRepository;
    @Autowired
    private EmailService emailService;

    public EmployeeRecordService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Transactional(readOnly = true)
    public List<EmployeeRecordResponse> getAllRecords() {
        return employeeRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(EmployeeRecordResponse::from)
                .toList();
    }

    public EmployeeRecordResponse createRecord(EmployeeRequest request, User registeredBy) {
        if (employeeRepository.existsByBadgeNumber(request.getBadgeNumber().trim())) {
            throw new ValidationException("Badge number is already registered.");
        }
        if (employeeRepository.existsByNationalId(request.getNationalId().trim())) {
            throw new ValidationException("National ID is already registered.");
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

        employee.setEmploymentStatus(request.approved()
                ? Employee.EmploymentStatus.ACTIVE
                : Employee.EmploymentStatus.REJECTED);
        employee.setReviewedBy(reviewer);
        employee.setReviewedAt(LocalDateTime.now());
        employee.setReviewRemarks(request.remarks() == null || request.remarks().isBlank()
                ? null
                : request.remarks().trim());
        Employee saved = employeeRepository.save(employee);
        notifyEmployee(saved, request.approved() ? "Staff registration approved" : "Staff registration rejected",
                request.approved()
                        ? "Your staff registration for badge " + saved.getBadgeNumber() + " was approved."
                        : "Your staff registration was rejected."
                                + (request.remarks() == null ? "" : " Reason: " + request.remarks()));
        return EmployeeRecordResponse.from(saved);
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
