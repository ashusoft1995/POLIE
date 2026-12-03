package et.gov.police.service;

import et.gov.police.dto.EmployeeRequest;
import et.gov.police.model.Employee;
import et.gov.police.model.User;
import et.gov.police.repository.EmployeeRepository;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Service for Employee management
 */
@Slf4j
@Service
@Transactional
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    /**
     * Get all employees with pagination
     */
    public Page<Employee> getAllEmployees(int page, int limit, Optional<String> department) {
        log.info("Fetching employees - page: {}, limit: {}", page, limit);
        
        Sort sort = Sort.by("fullName").ascending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        
        if (department.isPresent()) {
            return employeeRepository.findByDepartment(department.get(), pageable);
        }
        
        return employeeRepository.findAll(pageable);
    }

    /**
     * Get single employee
     */
    public Employee getEmployeeById(Long id) {
        log.info("Fetching employee - id: {}", id);
        return employeeRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Employee not found with ID: " + id
            ));
    }

    /**
     * Get employee by badge number
     */
    public Employee getEmployeeByBadge(String badge) {
        log.info("Fetching employee - badge: {}", badge);
        return employeeRepository.findByBadgeNumber(badge)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Employee not found with badge: " + badge
            ));
    }

    /**
     * Create employee
     */
    public Employee createEmployee(EmployeeRequest request) {
        log.info("Creating employee - fullName: {}", request.getFullName());
        
        validateEmployeeRequest(request);
        
        // Check for duplicate badge
        if (employeeRepository.findByBadgeNumber(request.getBadgeNumber()).isPresent()) {
            throw new ValidationException("Employee with badge " + request.getBadgeNumber() + " already exists");
        }
        
        // Check for duplicate email if provided
        if (request.getEmail() != null && !request.getEmail().isEmpty()) {
            if (employeeRepository.findByEmail(request.getEmail()).isPresent()) {
                throw new ValidationException("Employee with email " + request.getEmail() + " already exists");
            }
        }
        
        Employee employee = new Employee();
        employee.setFullName(request.getFullName());
        employee.setBadgeNumber(request.getBadgeNumber());
        employee.setRank(request.getRank());
        employee.setDepartment(request.getDepartment());
        employee.setPhone(request.getPhone());
        employee.setEmail(request.getEmail());
        employee.setStatus(Employee.EmploymentStatus.ACTIVE);
        employee.setCreatedAt(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());
        
        Employee saved = employeeRepository.save(employee);
        log.info("Employee created successfully - id: {}", saved.getId());
        return saved;
    }

    /**
     * Update employee
     */
    public Employee updateEmployee(Long id, EmployeeRequest request) {
        log.info("Updating employee - id: {}", id);
        
        validateEmployeeRequest(request);
        
        Employee employee = getEmployeeById(id);
        
        employee.setFullName(request.getFullName());
        employee.setRank(request.getRank());
        employee.setDepartment(request.getDepartment());
        employee.setPhone(request.getPhone());
        if (request.getEmail() != null) {
            employee.setEmail(request.getEmail());
        }
        employee.setUpdatedAt(LocalDateTime.now());
        
        Employee updated = employeeRepository.save(employee);
        log.info("Employee updated successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Delete employee
     */
    public void deleteEmployee(Long id) {
        log.info("Deleting employee - id: {}", id);
        
        Employee employee = getEmployeeById(id);
        employee.setStatus(Employee.EmploymentStatus.INACTIVE);
        employeeRepository.save(employee);
        
        log.info("Employee deactivated - id: {}", id);
    }

    /**
     * Get employees by department
     */
    public List<Employee> getEmployeesByDepartment(String department) {
        log.info("Fetching employees by department - department: {}", department);
        return employeeRepository.findByDepartment(department);
    }

    /**
     * Get active employees
     */
    public List<Employee> getActiveEmployees() {
        log.info("Fetching active employees");
        return employeeRepository.findByStatus(Employee.EmploymentStatus.ACTIVE);
    }

    /**
     * Validate employee request
     */
    private void validateEmployeeRequest(EmployeeRequest request) {
        if (request.getFullName() == null || request.getFullName().trim().isEmpty()) {
            throw new ValidationException("Full name is required");
        }
        
        if (request.getFullName().length() < 4) {
            throw new ValidationException("Full name must be at least 4 characters");
        }
        
        if (request.getBadgeNumber() == null || request.getBadgeNumber().trim().isEmpty()) {
            throw new ValidationException("Badge number is required");
        }
        
        if (request.getBadgeNumber().length() < 5) {
            throw new ValidationException("Badge number must be at least 5 characters");
        }
        
        if (request.getPhone() != null && !request.getPhone().matches("^(09|07)\\d{8}$")) {
            throw new ValidationException("Phone must be 09/07 followed by 8 digits");
        }
        
        if (request.getDepartment() == null || request.getDepartment().trim().isEmpty()) {
            throw new ValidationException("Department is required");
        }
    }
}
